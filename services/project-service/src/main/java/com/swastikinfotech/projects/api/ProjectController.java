package com.swastikinfotech.projects.api;
import java.util.Map;import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/projects") public class ProjectController{@GetMapping("/info") public Map<String,String> info(){return Map.of("service","project-service","status","ready");}}
