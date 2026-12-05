package com.petcare.adoptionservice.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.Optional;
import com.petcare.adoptionservice.client.PetServiceClient;
import com.petcare.adoptionservice.dto.AdoptionRequestDto;
import com.petcare.adoptionservice.entity.AdoptionRequest;
import com.petcare.adoptionservice.entity.AdoptionStatus;
import com.petcare.adoptionservice.exception.InvalidRequestException;
import com.petcare.adoptionservice.repository.AdoptionRequestRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class AdoptionRequestServiceTest {
    @Mock AdoptionRequestRepository repository;
    @Mock PetServiceClient petServiceClient;
    AdoptionRequestService service;

    @BeforeEach void setUp() { service = new AdoptionRequestService(repository, petServiceClient); }

    @Test void repeatingSameKeyReturnsOriginalRequestWithoutCreatingAnother() {
        AdoptionRequest prior = AdoptionRequest.builder().id(7L).petId(2L).adopterId(3L).shelterId(4L)
                .message("Hello").idempotencyKey("signup-7").status(AdoptionStatus.PENDING).build();
        when(repository.findByIdempotencyKey("signup-7")).thenReturn(Optional.of(prior));
        var response = service.createRequest(request(2L, "Hello"), "signup-7");
        assertEquals(7L, response.getId());
        verify(repository, never()).save(any());
        verifyNoInteractions(petServiceClient);
    }

    @Test void reusingKeyForDifferentPayloadIsRejected() {
        AdoptionRequest prior = AdoptionRequest.builder().id(7L).petId(2L).adopterId(3L).shelterId(4L)
                .message("Hello").idempotencyKey("signup-7").status(AdoptionStatus.PENDING).build();
        when(repository.findByIdempotencyKey("signup-7")).thenReturn(Optional.of(prior));
        assertThrows(InvalidRequestException.class, () -> service.createRequest(request(8L, "Hello"), "signup-7"));
        verify(repository, never()).save(any());
    }

    private AdoptionRequestDto request(Long petId, String message) {
        AdoptionRequestDto dto = new AdoptionRequestDto();
        dto.setPetId(petId); dto.setAdopterId(3L); dto.setShelterId(4L); dto.setMessage(message);
        return dto;
    }
}
