package com.bugtracker.dto;

import lombok.Data;
import java.util.Set;

@Data
@lombok.NoArgsConstructor
@lombok.AllArgsConstructor
public class SignupRequest {
    private String username;
    private String email;
    private Set<String> roles;
    private String password;
}
