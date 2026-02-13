package com.bugtracker.dto;

import lombok.Data;

@Data
@lombok.NoArgsConstructor
@lombok.AllArgsConstructor
public class LoginRequest {
    private String username;
    private String password;
}
