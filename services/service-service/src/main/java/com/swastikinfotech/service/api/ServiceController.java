package com.swastikinfotech.service.api;
import java.util.Map;import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/service") public class ServiceController{@GetMapping("/info") public Map<String,String> info(){return Map.of("service","service-service","status","ready");}}
