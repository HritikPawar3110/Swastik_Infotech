package com.swastikinfotech.billing.api;
import java.util.Map;import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/billing") public class BillingController{@GetMapping("/info") public Map<String,String> info(){return Map.of("service","billing-service","status","ready");}}
