package com.opticflow.common;

import jakarta.servlet.http.HttpServletRequest;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler(ApiException.class)
    ResponseEntity<ErrorEnvelope> handleApiException(ApiException exception, HttpServletRequest request) {
        return ResponseEntity.status(exception.getStatus())
                .body(envelope(
                        exception.getCode(),
                        exception.getMessage(),
                        List.of(),
                        request
                ));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ErrorEnvelope> handleValidation(
            MethodArgumentNotValidException exception,
            HttpServletRequest request
    ) {
        var fieldErrors = exception.getBindingResult().getFieldErrors().stream()
                .map(this::toFieldError)
                .toList();
        return ResponseEntity.badRequest()
                .body(envelope(
                        "VALIDATION_FAILED",
                        "One or more request fields are invalid.",
                        fieldErrors,
                        request
                ));
    }

    @ExceptionHandler(AuthenticationException.class)
    ResponseEntity<ErrorEnvelope> handleAuthentication(
            AuthenticationException exception,
            HttpServletRequest request
    ) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(envelope(
                        "AUTHENTICATION_FAILED",
                        "The supplied credentials are invalid.",
                        List.of(),
                        request
                ));
    }

    @ExceptionHandler(AccessDeniedException.class)
    ResponseEntity<ErrorEnvelope> handleAccessDenied(
            AccessDeniedException exception,
            HttpServletRequest request
    ) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(envelope(
                        "PERMISSION_DENIED",
                        "You do not have permission to perform this action.",
                        List.of(),
                        request
                ));
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<ErrorEnvelope> handleUnexpected(Exception exception, HttpServletRequest request) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(envelope(
                        "INTERNAL_ERROR",
                        "An unexpected error occurred.",
                        List.of(),
                        request
                ));
    }

    private FieldViolation toFieldError(FieldError error) {
        return new FieldViolation(error.getField(), error.getDefaultMessage());
    }

    private ErrorEnvelope envelope(
            String code,
            String message,
            List<FieldViolation> fieldErrors,
            HttpServletRequest request
    ) {
        var correlationId = request.getHeader("X-Correlation-ID");
        if (correlationId == null || correlationId.isBlank()) {
            correlationId = UUID.randomUUID().toString();
        }
        return new ErrorEnvelope(new ErrorBody(code, message, fieldErrors, correlationId, Instant.now()));
    }

    public record ErrorEnvelope(ErrorBody error) {
    }

    public record ErrorBody(
            String code,
            String message,
            List<FieldViolation> fieldErrors,
            String correlationId,
            Instant timestamp
    ) {
    }

    public record FieldViolation(String field, String message) {
    }
}
