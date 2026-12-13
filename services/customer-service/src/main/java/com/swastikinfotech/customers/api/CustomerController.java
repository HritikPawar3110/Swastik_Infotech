package com.swastikinfotech.customers.api;
import java.util.Map;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/customers") public class CustomerController { @GetMapping("/info") public Map<String,String> info(){return Map.of("service","customer-service","status","ready");} }
