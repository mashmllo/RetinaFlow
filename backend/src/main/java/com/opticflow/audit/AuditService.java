package com.opticflow.audit;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.opticflow.identity.AppUser;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class AuditService {

    private final AuditEventRepository auditEvents;
    private final ObjectMapper objectMapper;

    public AuditService(AuditEventRepository auditEvents, ObjectMapper objectMapper) {
        this.auditEvents = auditEvents;
        this.objectMapper = objectMapper;
    }

    public void record(
            UUID caseId,
            AppUser actor,
            String eventType,
            String entityType,
            UUID entityId,
            Map<String, ?> details,
            String correlationId
    ) {
        auditEvents.save(new AuditEvent(
                caseId,
                actor,
                eventType,
                entityType,
                entityId,
                toJson(details),
                correlationId
        ));
    }

    private String toJson(Map<String, ?> details) {
        try {
            return objectMapper.writeValueAsString(details);
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Could not serialise audit details", exception);
        }
    }
}
