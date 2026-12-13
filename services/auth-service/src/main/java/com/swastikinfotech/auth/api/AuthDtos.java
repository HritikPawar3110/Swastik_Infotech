package com.swastikinfotech.auth.api;
import jakarta.validation.constraints.*;
public final class AuthDtos {private AuthDtos(){} public record RegisterRequest(@NotBlank @Size(max=160) String name,@NotBlank @Email @Size(max=190) String email,@NotBlank @Size(min=8,max=72) String password){} public record LoginRequest(@NotBlank @Email String email,@NotBlank String password){} public record AuthResponse(String token,Long userId,String name,String email,String role){} }
