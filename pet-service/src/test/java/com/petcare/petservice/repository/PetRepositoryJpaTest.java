package com.petcare.petservice.repository;

import com.petcare.petservice.entity.Pet;
import com.petcare.petservice.entity.PetStatus;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest(properties = {"spring.datasource.url=jdbc:h2:mem:pets;DB_CLOSE_DELAY=-1", "spring.datasource.driver-class-name=org.h2.Driver", "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect", "spring.jpa.hibernate.ddl-auto=create-drop"})
class PetRepositoryJpaTest {
    @Autowired PetRepository pets;

    @Test void savesFindsAndAuditsPetWithDatabase() throws InterruptedException {
        Pet pet = Pet.builder().name("Milo").species("Cat").breed("Tabby").ageInMonths(18)
                .gender("Male").shelterId(4L).build();
        Pet saved = pets.saveAndFlush(pet);
        assertThat(saved.getId()).isNotNull();
        assertThat(saved.getCreatedAt()).isNotNull();
        assertThat(saved.getUpdatedAt()).isNotNull();
        var created = saved.getCreatedAt();

        Thread.sleep(20);
        saved.setStatus(PetStatus.ADOPTED);
        Pet updated = pets.saveAndFlush(saved);
        assertThat(pets.findById(updated.getId())).get().extracting(Pet::getStatus).isEqualTo(PetStatus.ADOPTED);
        assertThat(updated.getCreatedAt()).isEqualTo(created);
        assertThat(updated.getUpdatedAt()).isAfter(created);
    }
}
