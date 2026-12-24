package com.example.starter.shared.persistence;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.starter.TestcontainersConfiguration;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

/**
 * The query limit protects requests and must not reach migrations. The database arrives through spring.datasource.* as
 * in production: @ServiceConnection would already give Flyway its own connection and hide a regression.
 */
@ActiveProfiles("test")
@Testcontainers
@SpringBootTest(properties = "spring.datasource.hikari.data-source-properties.socketTimeout=1")
class MigrationDataSourceIT {
    private static final String SLOW = "SELECT pg_sleep(2)";

    @Container
    private static final PostgreSQLContainer POSTGRES =
            new PostgreSQLContainer(TestcontainersConfiguration.POSTGRES_IMAGE);

    @DynamicPropertySource
    static void datasource(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", POSTGRES::getJdbcUrl);
        registry.add("spring.datasource.username", POSTGRES::getUsername);
        registry.add("spring.datasource.password", POSTGRES::getPassword);
    }

    @Autowired
    private Flyway flyway;

    @Autowired
    private JdbcTemplate jdbc;

    @Test
    void slowMigrationsFinishWhileSlowRequestsAreCut() {
        assertThatThrownBy(() -> jdbc.execute(SLOW)).isInstanceOf(RuntimeException.class);
        var migrations = new JdbcTemplate(flyway.getConfiguration().getDataSource());
        assertThatCode(() -> migrations.execute(SLOW)).doesNotThrowAnyException();
    }
}
