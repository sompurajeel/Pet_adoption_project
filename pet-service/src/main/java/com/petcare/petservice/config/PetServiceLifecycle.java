package com.petcare.petservice.config;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/** Demonstrates a singleton bean's startup and shutdown lifecycle callbacks. */
@Component
public class PetServiceLifecycle {
    private static final Logger log = LoggerFactory.getLogger(PetServiceLifecycle.class);
    @PostConstruct void onStart() { log.info("Pet Service lifecycle bean initialized"); }
    @PreDestroy void onStop() { log.info("Pet Service lifecycle bean is shutting down"); }
}
