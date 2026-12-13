package com.swastikinfotech.auth.api;
import java.util.Map;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/auth") public class AuthController { @GetMapping("/info") public Map<String,String> info(){return Map.of("service","auth-service","status","ready");} }
