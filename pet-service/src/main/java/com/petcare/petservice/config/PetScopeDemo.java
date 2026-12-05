package com.petcare.petservice.config;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Component;

/** Singleton consumer that obtains a fresh prototype trace for each operation. */
@Component
public class PetScopeDemo {
    private final ObjectProvider<PetRequestTrace> traces;
    public PetScopeDemo(ObjectProvider<PetRequestTrace> traces) { this.traces = traces; }
    public PetRequestTrace nextTrace() { return traces.getObject(); }
}
