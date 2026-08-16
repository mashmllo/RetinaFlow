package com.opticflow.auth;

import com.opticflow.config.JwtProperties;
import com.opticflow.identity.AppUser;
import com.opticflow.identity.AppUserRepository;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final AppUserRepository users;
    private final JwtEncoder jwtEncoder;
    private final JwtProperties jwtProperties;

    public AuthService(
            AuthenticationManager authenticationManager,
            AppUserRepository users,
            JwtEncoder jwtEncoder,
            JwtProperties jwtProperties
    ) {
        this.authenticationManager = authenticationManager;
        this.users = users;
        this.jwtEncoder = jwtEncoder;
        this.jwtProperties = jwtProperties;
    }

    public LoginResult login(String email, String password) {
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, password));
        var user = requireUser(email);
        var now = Instant.now();
        var expiresAt = now.plus(jwtProperties.accessTokenMinutes(), ChronoUnit.MINUTES);
        var claimsBuilder = JwtClaimsSet.builder()
                .issuer(jwtProperties.issuer())
                .issuedAt(now)
                .expiresAt(expiresAt)
                .subject(user.getEmail())
                .claim("userId", user.getId().toString())
                .claim("role", "ROLE_" + user.getApplicationRole().name());
        if (user.getMedicalRank() != null) {
            claimsBuilder.claim("medicalRank", user.getMedicalRank().name());
        }
        var claims = claimsBuilder.build();
        var header = JwsHeader.with(MacAlgorithm.HS256).build();
        var token = jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        return new LoginResult(token, expiresAt, UserView.from(user));
    }

    public UserView currentUser(String email) {
        return UserView.from(requireUser(email));
    }

    private AppUser requireUser(String email) {
        return users.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalStateException("Authenticated user no longer exists"));
    }

    public record LoginResult(String accessToken, Instant expiresAt, UserView user) {
    }

    public record UserView(
            java.util.UUID id,
            String email,
            String displayName,
            String applicationRole,
            String medicalRank
    ) {
        static UserView from(AppUser user) {
            return new UserView(
                    user.getId(),
                    user.getEmail(),
                    user.getDisplayName(),
                    user.getApplicationRole().name(),
                    user.getMedicalRank() == null ? null : user.getMedicalRank().name()
            );
        }
    }
}
