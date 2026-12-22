# syntax=docker/dockerfile:1
# Imagen única de la aplicación (ADR 0004): React compilado dentro del jar de Spring Boot, un solo proceso y un solo
# puerto. Sirve igual para `docker compose up`, los E2E y cualquier hosting que acepte un Dockerfile.

FROM node:24.21.0-alpine AS client
WORKDIR /client
COPY client/package.json client/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund
COPY client/ ./
RUN npm run build

FROM eclipse-temurin:21.0.12_8-jdk-noble AS server
WORKDIR /server
COPY server/.mvn/ .mvn/
COPY server/mvnw server/pom.xml ./
RUN --mount=type=cache,target=/root/.m2 ./mvnw -B -ntp -q dependency:resolve
COPY server/src/main/ src/main/
COPY --from=client /client/dist/ src/main/resources/static/
# Los tests corren en CI; aquí solo se empaqueta. extract separa dependencias (casi nunca cambian) del código propio.
RUN --mount=type=cache,target=/root/.m2 ./mvnw -B -ntp -q -Dmaven.test.skip=true package \
    && java -Djarmode=tools -jar target/*-server-*.jar extract --layers --destination /extracted \
    && mv /extracted/application/*.jar /extracted/application/app.jar

FROM eclipse-temurin:21.0.12_8-jre-noble
RUN useradd --system --home-dir /app --shell /usr/sbin/nologin app
WORKDIR /app
COPY --from=server /extracted/dependencies/ ./
COPY --from=server /extracted/spring-boot-loader/ ./
COPY --from=server /extracted/snapshot-dependencies/ ./
COPY --from=server /extracted/application/ ./
# Pensado para planes chicos (512 MB): GC serial, solo C1 y la mitad de la memoria para el heap. Con más recursos,
# sobrescribir JAVA_TOOL_OPTIONS en el hosting.
ENV JAVA_TOOL_OPTIONS="-XX:+UseSerialGC -XX:TieredStopAtLevel=1 -XX:MaxRAMPercentage=50 -Duser.timezone=UTC"
# Entrenamiento de CDS: arranca el contexto sin red ni base de datos y archiva las clases ya cargadas.
RUN java -Xlog:cds=error -XX:ArchiveClassesAtExit=app.jsa -Dspring.context.exit=onRefresh \
    -Dspring.profiles.active=local \
    -Dspring.flyway.enabled=false -Dspring.jpa.hibernate.ddl-auto=none \
    -Dspring.jpa.properties.hibernate.boot.allow_jdbc_metadata_access=false \
    -Dspring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect \
    -jar app.jar
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-XX:SharedArchiveFile=app.jsa", "-jar", "app.jar"]
