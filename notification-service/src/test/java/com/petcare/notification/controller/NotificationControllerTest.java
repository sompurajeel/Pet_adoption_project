package com.petcare.notification.controller;

import com.petcare.notification.entity.Notification;
import com.petcare.notification.repository.NotificationRepository;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class NotificationControllerTest {
    private final NotificationRepository repository = mock(NotificationRepository.class);
    private final NotificationController controller = new NotificationController(repository);

    @Test void usersCanReadOnlyTheirOwnNotifications() {
        var own = new Notification(7L, "Welcome", "INFO");
        when(repository.findById(1L)).thenReturn(Optional.of(own));
        when(repository.save(own)).thenReturn(own);
        assertSame(own, controller.read(1L, user(7L)));

        var failure = assertThrows(ResponseStatusException.class, () -> controller.read(1L, user(8L)));
        assertEquals(HttpStatus.FORBIDDEN, failure.getStatusCode());
        verify(repository, times(1)).save(own);
    }

    @Test void adminsCanCreateNotificationsForOtherUsers() {
        var admin = new UsernamePasswordAuthenticationToken("admin@example.com", null,
                List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));
        var created = new Notification(7L, "Request received", "ADOPTION");
        when(repository.save(any(Notification.class))).thenReturn(created);
        assertSame(created, controller.create(new NotificationController.CreateNotification(7L, "Request received", "ADOPTION"), admin));
    }

    private UsernamePasswordAuthenticationToken user(Long id) {
        var auth = new UsernamePasswordAuthenticationToken("user@example.com", null,
                List.of(new SimpleGrantedAuthority("ROLE_USER")));
        auth.setDetails(id);
        return auth;
    }
}
