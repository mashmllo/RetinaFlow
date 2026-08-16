package com.opticflow.config;

import com.opticflow.identity.AppUser;
import com.opticflow.identity.AppUserRepository;
import com.opticflow.identity.ApplicationRole;
import com.opticflow.identity.MedicalRank;
import java.util.List;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@ConditionalOnProperty(name = "app.demo.seed-users", havingValue = "true")
public class DemoUserSeeder implements ApplicationRunner {

    private final AppUserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final String demoPassword;

    public DemoUserSeeder(
            AppUserRepository users,
            PasswordEncoder passwordEncoder,
            @Value("${app.demo.password}") String demoPassword
    ) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.demoPassword = demoPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        var encodedPassword = passwordEncoder.encode(demoPassword);
        var demoUsers = List.of(
                new AppUser("admin@opticflow.local", encodedPassword, "Demo Admin", ApplicationRole.ADMIN, null),
                new AppUser("staff@opticflow.local", encodedPassword, "Demo Clinic Staff", ApplicationRole.CLINIC_STAFF, null),
                new AppUser("mo@opticflow.local", encodedPassword, "Demo Medical Officer", ApplicationRole.CLINICIAN, MedicalRank.MEDICAL_OFFICER),
                new AppUser("associate@opticflow.local", encodedPassword, "Demo Associate Consultant", ApplicationRole.CLINICIAN, MedicalRank.ASSOCIATE_CONSULTANT),
                new AppUser("consultant@opticflow.local", encodedPassword, "Demo Consultant", ApplicationRole.CLINICIAN, MedicalRank.CONSULTANT),
                new AppUser("senior@opticflow.local", encodedPassword, "Demo Senior Consultant", ApplicationRole.CLINICIAN, MedicalRank.SENIOR_CONSULTANT),
                new AppUser("hod@opticflow.local", encodedPassword, "Demo Head of Department", ApplicationRole.CLINICIAN, MedicalRank.HEAD_OF_DEPARTMENT)
        );

        demoUsers.stream()
                .filter(user -> !users.existsByEmailIgnoreCase(user.getEmail()))
                .forEach(users::save);
    }
}
