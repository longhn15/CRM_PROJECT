package com.crm.retail;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
@ActiveProfiles("test")
class FlywayMigrationTest {

    private static final String MYSQL_ROOT_URL = "jdbc:mysql://localhost:3306/?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC";
    private static final String MYSQL_TEST_DB_URL = "jdbc:mysql://localhost:3306/crm_retail_test?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC";
    private static final String MYSQL_USERNAME = "root";
    private static final String MYSQL_PASSWORD = "root";

    @DynamicPropertySource
    static void registerProperties(DynamicPropertyRegistry registry) {
        ensureTestDatabaseExists();

        registry.add("spring.datasource.url", () -> MYSQL_TEST_DB_URL);
        registry.add("spring.datasource.username", () -> MYSQL_USERNAME);
        registry.add("spring.datasource.password", () -> MYSQL_PASSWORD);
        registry.add("spring.datasource.driver-class-name", () -> "com.mysql.cj.jdbc.Driver");
        registry.add("spring.flyway.enabled", () -> "true");
        registry.add("spring.jpa.hibernate.ddl-auto", () -> "none");
    }

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void flywayMigrations_runOnCleanDatabase() {
        Integer migrationCount = jdbcTemplate.queryForObject("select count(*) from flyway_schema_history", Integer.class);
        assertThat(migrationCount).isNotNull();
        assertThat(migrationCount).isGreaterThan(0);
    }

    private static void ensureTestDatabaseExists() {
        try (Connection connection = DriverManager.getConnection(MYSQL_ROOT_URL, MYSQL_USERNAME, MYSQL_PASSWORD);
             Statement statement = connection.createStatement()) {
            statement.executeUpdate("DROP DATABASE IF EXISTS crm_retail_test");
            statement.executeUpdate("CREATE DATABASE IF NOT EXISTS crm_retail_test");
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to prepare MySQL test database", ex);
        }
    }
}
