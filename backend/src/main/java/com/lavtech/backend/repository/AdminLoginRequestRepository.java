package com.lavtech.backend.repository;

import com.lavtech.backend.model.AdminLoginRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AdminLoginRequestRepository extends JpaRepository<AdminLoginRequest, String> {
}
