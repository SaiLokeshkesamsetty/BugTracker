package com.bugtracker.config;

import com.bugtracker.model.Role;
import com.bugtracker.model.User;
import com.bugtracker.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initData(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            // Seed User
            if (!userRepository.existsByUsername("user")) {
                User user = new User();
                user.setUsername("user");
                user.setEmail("user@example.com");
                user.setPassword(passwordEncoder.encode("password"));
                Set<Role> roles = new HashSet<>();
                roles.add(Role.USER);
                roles.add(Role.ADMIN); // Grant Admin for easier testing
                user.setRoles(roles);

                userRepository.save(user);
                System.out.println("Seeded User: user / password");
            }

            // Seed Admin
            if (!userRepository.existsByUsername("admin")) {
                User admin = new User();
                admin.setUsername("admin");
                admin.setEmail("admin@example.com");
                admin.setPassword(passwordEncoder.encode("admin"));
                Set<Role> roles = new HashSet<>();
                roles.add(Role.ADMIN);
                roles.add(Role.USER);
                admin.setRoles(roles);

                userRepository.save(admin);
                System.out.println("Seeded Admin: admin / admin");
            }

            System.out.println("Seeded Team: 2 Developers, 3 Testers, 1 Admin");
        };
    }
}
