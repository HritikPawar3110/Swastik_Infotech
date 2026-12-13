package com.swastikinfotech.auth.security;
import static org.junit.jupiter.api.Assertions.*;import org.junit.jupiter.api.Test;
class JwtServiceTest {@Test void createsAndReadsSignedToken(){JwtService jwt=new JwtService("local-development-secret-key-change-this-before-deployment-123456",60000);String token=jwt.generate("admin@swastik.test","ADMIN");assertEquals("admin@swastik.test",jwt.subject(token));}}
