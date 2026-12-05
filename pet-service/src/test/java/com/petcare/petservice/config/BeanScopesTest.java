package com.petcare.petservice.config;

import static org.junit.jupiter.api.Assertions.assertNotSame;
import static org.junit.jupiter.api.Assertions.assertSame;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;

class BeanScopesTest {
    @Test void componentIsSingletonAndTraceIsPrototype() {
        try (var context = new AnnotationConfigApplicationContext(
                PetScopeDemo.class, PetRequestTrace.class, PetServiceLifecycle.class)) {
            assertSame(context.getBean(PetScopeDemo.class), context.getBean(PetScopeDemo.class));
            assertNotSame(context.getBean(PetRequestTrace.class), context.getBean(PetRequestTrace.class));
            PetScopeDemo singleton = context.getBean(PetScopeDemo.class);
            assertNotSame(singleton.nextTrace(), singleton.nextTrace());
        }
    }
}
