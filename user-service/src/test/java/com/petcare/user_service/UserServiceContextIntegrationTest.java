package com.petcare.user_service;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import com.petcare.user_service.repository.UserRepository;
import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(properties = {"spring.datasource.url=jdbc:h2:mem:usercontext;DB_CLOSE_DELAY=-1;NON_KEYWORDS=USER", "spring.datasource.driver-class-name=org.h2.Driver", "spring.datasource.username=sa", "spring.datasource.password=", "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect", "spring.jpa.hibernate.ddl-auto=create-drop", "eureka.client.enabled=false", "app.admin.email=admin-test@example.com", "app.admin.password=TestAdmin@123"})
class UserServiceContextIntegrationTest {
    @Autowired UserRepository users;

    @Test void startsWithDatabaseBackedSecurityAndAdminSeeder() {
        assertThat(users.findByEmail("admin-test@example.com")).isPresent();
    }
}
