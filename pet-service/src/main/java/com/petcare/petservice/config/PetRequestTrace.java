package com.petcare.petservice.config;

import java.util.UUID;
import org.springframework.context.annotation.Scope;
import org.springframework.stereotype.Component;
import static org.springframework.beans.factory.config.ConfigurableBeanFactory.SCOPE_PROTOTYPE;

/** A fresh instance is created for every lookup (prototype scope). */
@Component
@Scope(SCOPE_PROTOTYPE)
public class PetRequestTrace {
    private final String id = UUID.randomUUID().toString();
    public String getId() { return id; }
}
