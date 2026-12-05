package com.petcare.notification.controller;

import com.petcare.notification.entity.Notification;
import com.petcare.notification.repository.NotificationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping({"/api/notifications", "/api/v1/notifications"})
public class NotificationController {
    private final NotificationRepository repo;
    public NotificationController(NotificationRepository repo) { this.repo = repo; }
    public record CreateNotification(Long userId, String message, String type) {}

    @PostMapping public Notification create(@RequestBody CreateNotification d, Authentication auth) {
        if (d.userId() == null || d.message() == null || d.message().isBlank())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId and message required");
        requireOwnerOrAdmin(auth, d.userId());
        return repo.save(new Notification(d.userId(), d.message(), d.type() == null ? "INFO" : d.type()));
    }

    @GetMapping("/user/{userId}") public List<Notification> list(@PathVariable Long userId, Authentication auth) {
        requireOwnerOrAdmin(auth, userId);
        return repo.findByUserIdOrderByCreatedAtDesc(userId);
    }
    @GetMapping("/user/{userId}/unread-count") public long unread(@PathVariable Long userId, Authentication auth) {
        requireOwnerOrAdmin(auth, userId);
        return repo.countByUserIdAndReadStatusFalse(userId);
    }
    @PutMapping("/{id}/read") public Notification read(@PathVariable Long id, Authentication auth) {
        Notification n = findOwned(id, auth); n.setReadStatus(true); return repo.save(n);
    }
    @PutMapping("/user/{userId}/read-all") public List<Notification> readAll(@PathVariable Long userId, Authentication auth) {
        requireOwnerOrAdmin(auth, userId);
        var items = repo.findByUserIdOrderByCreatedAtDesc(userId); items.forEach(n -> n.setReadStatus(true)); return repo.saveAll(items);
    }
    @DeleteMapping("/{id}") public void delete(@PathVariable Long id, Authentication auth) {
        findOwned(id, auth); repo.deleteById(id);
    }

    private Notification findOwned(Long id, Authentication auth) {
        Notification notification = repo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        requireOwnerOrAdmin(auth, notification.getUserId());
        return notification;
    }
    private void requireOwnerOrAdmin(Authentication auth, Long userId) {
        if (auth == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        if (auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))) return;
        Object principalId = auth.getDetails();
        if (principalId == null || !userId.equals(Long.valueOf(principalId.toString())))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Notifications belong to another user");
    }
}
