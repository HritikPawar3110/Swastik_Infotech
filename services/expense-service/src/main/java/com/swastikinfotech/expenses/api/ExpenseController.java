package com.swastikinfotech.expenses.api;
import java.util.Map;import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/expenses") public class ExpenseController{@GetMapping("/info") public Map<String,String> info(){return Map.of("service","expense-service","status","ready");}}
