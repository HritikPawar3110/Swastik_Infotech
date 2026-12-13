package com.swastikinfotech.technicians.api;
import java.util.Map;import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/technicians") public class TechnicianController{@GetMapping("/info") public Map<String,String> info(){return Map.of("service","technician-service","status","ready");}}
