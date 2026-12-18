package com.ztcos.user;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Seeds a demo admin account on first start so the login flow works out of the box. */
@Component
public class UserSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(UserSeeder.class);

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.admin-username:admin}")
    private String adminUsername;

    @Value("${app.seed.admin-password:Ztcos@123}")
    private String adminPassword;

    @Value("${app.seed.admin-display-name:管理员}")
    private String adminDisplayName;

    public UserSeeder(AppUserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.findByUsername(adminUsername).isPresent()) {
            return;
        }
        AppUser admin = new AppUser(adminUsername, passwordEncoder.encode(adminPassword), adminDisplayName, "ADMIN");
        userRepository.save(admin);
        log.info("Seeded default account '{}' (change SEED_ADMIN_PASSWORD in non-dev environments)", adminUsername);
    }
}
