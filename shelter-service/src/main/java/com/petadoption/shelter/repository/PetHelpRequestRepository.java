package com.petadoption.shelter.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import com.petadoption.shelter.entity.PetHelpRequest;

public interface PetHelpRequestRepository extends JpaRepository<PetHelpRequest, Long> {
    @EntityGraph(attributePaths = "shelter")
    List<PetHelpRequest> findByStatusOrderByCreatedAtDesc(String status);
    @EntityGraph(attributePaths = "shelter")
    List<PetHelpRequest> findAllByOrderByCreatedAtDesc();
}
