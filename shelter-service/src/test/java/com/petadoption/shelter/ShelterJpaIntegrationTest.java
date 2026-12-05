package com.petadoption.shelter;

import com.petadoption.shelter.entity.PetHelpRequest;
import com.petadoption.shelter.entity.Shelter;
import jakarta.persistence.EntityManager;
import org.hibernate.Hibernate;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(properties = {"spring.datasource.url=jdbc:h2:mem:shelters;DB_CLOSE_DELAY=-1", "spring.datasource.driver-class-name=org.h2.Driver", "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect", "spring.jpa.hibernate.ddl-auto=create-drop", "eureka.client.enabled=false"})
@Transactional
class ShelterJpaIntegrationTest {
    @Autowired EntityManager em;

    @Test void oneToManyPersistsAndLoadsChildrenLazilyAndAuditsShelter() {
        Shelter shelter = new Shelter();
        shelter.setName("Hope House"); shelter.setEmail("hope@example.com");
        shelter.setApprovalStatus("APPROVED");
        em.persist(shelter);
        PetHelpRequest request = new PetHelpRequest();
        request.setShelter(shelter); request.setPetName("Poppy"); request.setHelpType("Food"); request.setDescription("Food support needed");
        em.persist(request);
        em.flush();
        Long id = shelter.getId();
        assertThat(shelter.getCreatedAt()).isNotNull();
        assertThat(shelter.getUpdatedAt()).isNotNull();

        em.clear();
        Shelter loaded = em.find(Shelter.class, id);
        assertThat(Hibernate.isInitialized(loaded.getHelpRequests())).isFalse();
        assertThat(loaded.getHelpRequests()).hasSize(1);
        assertThat(loaded.getHelpRequests().get(0).getPetName()).isEqualTo("Poppy");
        assertThat(Hibernate.isInitialized(loaded.getHelpRequests())).isTrue();
    }
}
