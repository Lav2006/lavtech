package com.lavtech.backend.repository;

import com.lavtech.backend.model.AnnouncementSetting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AnnouncementRepository extends JpaRepository<AnnouncementSetting, String> {
}
