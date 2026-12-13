package com.swastikinfotech.crm.api;
import java.util.Map;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/crm") public class CrmController { @GetMapping("/info") public Map<String,String> info(){return Map.of("service","crm-service","status","ready");} }
