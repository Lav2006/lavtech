package com.lavtech.backend.repository;

import com.lavtech.backend.model.Inquiry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InquiryRepository extends JpaRepository<Inquiry, String> {
    List<Inquiry> findAllByOrderByCreatedAtDesc();
    Optional<Inquiry> findByFirebaseDocId(String firebaseDocId);
}
