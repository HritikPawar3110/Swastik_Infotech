package com.swastikinfotech.auth.service;
import com.swastikinfotech.auth.api.AuthDtos.*;import com.swastikinfotech.auth.domain.*;import com.swastikinfotech.auth.security.JwtService;import org.springframework.http.HttpStatus;import org.springframework.security.crypto.password.PasswordEncoder;import org.springframework.stereotype.Service;import org.springframework.web.server.ResponseStatusException;
@Service public class AuthService {
 private final UserRepository users;private final PasswordEncoder encoder;private final JwtService jwt;
 public AuthService(UserRepository users,PasswordEncoder encoder,JwtService jwt){this.users=users;this.encoder=encoder;this.jwt=jwt;}
 public AuthResponse register(RegisterRequest r){String email=r.email().trim().toLowerCase();if(users.existsByEmailIgnoreCase(email))throw new ResponseStatusException(HttpStatus.CONFLICT,"Email is already registered");User u=users.save(new User(r.name().trim(),email,encoder.encode(r.password()),"ADMIN"));return response(u);}
 public AuthResponse login(LoginRequest r){User u=users.findByEmailIgnoreCase(r.email().trim()).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Invalid email or password"));if(!"ACTIVE".equals(u.getStatus())||!encoder.matches(r.password(),u.getPasswordHash()))throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Invalid email or password");return response(u);}
 private AuthResponse response(User u){return new AuthResponse(jwt.generate(u.getEmail(),u.getRole()),u.getId(),u.getName(),u.getEmail(),u.getRole());}
}
