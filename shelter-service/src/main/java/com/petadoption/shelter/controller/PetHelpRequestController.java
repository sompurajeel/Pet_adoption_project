package com.petadoption.shelter.controller;

import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.petadoption.shelter.entity.PetHelpRequest;
import com.petadoption.shelter.entity.Shelter;
import com.petadoption.shelter.repository.PetHelpRequestRepository;
import com.petadoption.shelter.repository.ShelterRepository;

@RestController
@RequestMapping({"/help-requests", "/api/v1/help-requests"})
public class PetHelpRequestController {
    private final PetHelpRequestRepository requests;
    private final ShelterRepository shelters;

    public PetHelpRequestController(PetHelpRequestRepository requests, ShelterRepository shelters) {
        this.requests = requests;
        this.shelters = shelters;
    }

    @GetMapping
    public List<PetHelpRequest> approved() {
        return requests.findByStatusOrderByCreatedAtDesc("APPROVED");
    }

    @GetMapping("/admin")
    public List<PetHelpRequest> allForAdmin() {
        return requests.findAllByOrderByCreatedAtDesc();
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String, Object> body) {
        try {
            Long shelterId = Long.valueOf(String.valueOf(body.get("shelterId")));
            Shelter shelter = shelters.findById(shelterId).orElse(null);
            if (shelter == null || !"APPROVED".equalsIgnoreCase(shelter.getApprovalStatus()))
                return ResponseEntity.badRequest().body(Map.of("message", "Choose an approved shelter."));
            String petName = String.valueOf(body.getOrDefault("petName", "")).trim();
            String helpType = String.valueOf(body.getOrDefault("helpType", "")).trim();
            String description = String.valueOf(body.getOrDefault("description", "")).trim();
            if (petName.isBlank() || helpType.isBlank() || description.isBlank())
                return ResponseEntity.badRequest().body(Map.of("message", "Pet name, help type and description are required."));
            PetHelpRequest request = new PetHelpRequest();
            request.setShelter(shelter);
            request.setPetName(petName);
            request.setHelpType(helpType);
            request.setDescription(description);
            request.setImageUrl(String.valueOf(body.getOrDefault("imageUrl", "")).trim());
            request.setStatus("PENDING");
            return ResponseEntity.ok(requests.save(request));
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid shelter or request details."));
        }
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<?> approve(@PathVariable Long id) { return updateStatus(id, "APPROVED"); }
    @PutMapping("/{id}/reject")
    public ResponseEntity<?> reject(@PathVariable Long id) { return updateStatus(id, "REJECTED"); }
    private ResponseEntity<?> updateStatus(Long id, String status) {
        var found = requests.findById(id);
        if (found.isEmpty()) return ResponseEntity.notFound().build();
        PetHelpRequest item = found.get();
        item.setStatus(status);
        return ResponseEntity.ok(requests.save(item));
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!requests.existsById(id)) return ResponseEntity.notFound().build();
        requests.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
