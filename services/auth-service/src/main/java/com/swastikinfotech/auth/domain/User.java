package com.swastikinfotech.auth.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name="users")
public class User {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(nullable=false,length=160) private String name;
    @Column(nullable=false,length=40) private String status="ACTIVE";
    @Column(nullable=false,unique=true,length=190) private String email;
    @Column(name="password_hash",nullable=false,length=100) private String passwordHash;
    @Column(nullable=false,length=30) private String role="ADMIN";
    @Column(name="created_at",insertable=false,updatable=false) private Instant createdAt;
    @Column(name="updated_at",insertable=false,updatable=false) private Instant updatedAt;
    protected User() {}
    public User(String name,String email,String passwordHash,String role){this.name=name;this.email=email;this.passwordHash=passwordHash;this.role=role;}
    public Long getId(){return id;} public String getName(){return name;} public String getStatus(){return status;}
    public String getEmail(){return email;} public String getPasswordHash(){return passwordHash;} public String getRole(){return role;}
}
