package com.example.starter.shared.persistence;

import org.springframework.boot.flyway.autoconfigure.FlywayConfigurationCustomizer;
import org.springframework.boot.jdbc.autoconfigure.JdbcConnectionDetails;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

/**
 * Requests fail fast through the pool's short socket timeout, but a backfill, an index build or a wait for the previous
 * instance's lock may take longer. Flyway therefore opens its own connection to the same database, without that limit.
 */
@Configuration(proxyBeanMethods = false)
class MigrationDataSource {
    @Bean
    FlywayConfigurationCustomizer migrationsWithoutSocketTimeout(JdbcConnectionDetails database) {
        return flyway -> flyway.dataSource(
                new DriverManagerDataSource(database.getJdbcUrl(), database.getUsername(), database.getPassword()));
    }
}
