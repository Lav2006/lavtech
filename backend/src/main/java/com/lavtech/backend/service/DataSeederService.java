package com.lavtech.backend.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lavtech.backend.model.AnnouncementSetting;
import com.lavtech.backend.model.Inquiry;
import com.lavtech.backend.model.Product;
import com.lavtech.backend.repository.AnnouncementRepository;
import com.lavtech.backend.repository.InquiryRepository;
import com.lavtech.backend.repository.ProductRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.InputStream;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Service
public class DataSeederService implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeederService.class);

    private final ProductRepository productRepository;
    private final AnnouncementRepository announcementRepository;
    private final InquiryRepository inquiryRepository;
    private final FirebaseSyncService firebaseSyncService;
    private final ObjectMapper mapper = new ObjectMapper();

    public DataSeederService(ProductRepository productRepository,
                             AnnouncementRepository announcementRepository,
                             InquiryRepository inquiryRepository,
                             FirebaseSyncService firebaseSyncService) {
        this.productRepository = productRepository;
        this.announcementRepository = announcementRepository;
        this.inquiryRepository = inquiryRepository;
        this.firebaseSyncService = firebaseSyncService;
    }

    @Override
    public void run(String... args) {
        seedProductsIfEmpty();
        seedAnnouncementIfEmpty();
        syncInquiriesFromFirestore();
    }

    private void seedProductsIfEmpty() {
        try {
            if (productRepository.count() == 0) {
                ClassPathResource resource = new ClassPathResource("data/products.json");
                if (resource.exists()) {
                    try (InputStream is = resource.getInputStream()) {
                        List<Product> products = mapper.readValue(is, new TypeReference<List<Product>>() {});
                        long baseTime = System.currentTimeMillis();
                        for (int i = 0; i < products.size(); i++) {
                            Product p = products.get(i);
                            if (p.getCreatedAt() == null || p.getCreatedAt().isBlank()) {
                                p.setCreatedAt(Instant.ofEpochMilli(baseTime - (i * 1000L)).toString());
                            }
                        }
                        productRepository.saveAll(products);
                        log.info("Seeded {} Lav Tech products into MySQL.", products.size());
                    }
                }
            }
        } catch (Exception e) {
            log.warn("Product seeding notice: {}", e.getMessage());
        }
    }

    private void seedAnnouncementIfEmpty() {
        try {
            if (announcementRepository.findById("announcement").isEmpty()) {
                Optional<AnnouncementSetting> cloudOpt = firebaseSyncService.fetchAnnouncementFromFirestore();
                if (cloudOpt.isPresent()) {
                    announcementRepository.save(cloudOpt.get());
                    log.info("Synced live announcement settings from Firebase Firestore into MySQL.");
                    return;
                }

                ClassPathResource resource = new ClassPathResource("data/announcement.json");
                if (resource.exists()) {
                    try (InputStream is = resource.getInputStream()) {
                        AnnouncementSetting local = mapper.readValue(is, AnnouncementSetting.class);
                        local.setId("announcement");
                        if (local.getUpdatedAt() == null || local.getUpdatedAt().isBlank()) {
                            local.setUpdatedAt(Instant.now().toString());
                        }
                        announcementRepository.save(local);
                        log.info("Seeded default announcement settings into MySQL.");
                    }
                }
            }
        } catch (Exception e) {
            log.warn("Announcement seeding notice: {}", e.getMessage());
        }
    }

    public void syncInquiriesFromFirestore() {
        try {
            List<Inquiry> cloudInquiries = firebaseSyncService.fetchInquiriesFromFirestore();
            for (Inquiry cloud : cloudInquiries) {
                boolean exists = inquiryRepository.findByFirebaseDocId(cloud.getFirebaseDocId()).isPresent()
                        || inquiryRepository.existsById(cloud.getId());
                if (!exists) {
                    if (cloud.getCreatedAt() == null || cloud.getCreatedAt().isBlank()) {
                        cloud.setCreatedAt(Instant.now().toString());
                    }
                    inquiryRepository.save(cloud);
                }
            }
        } catch (Exception e) {
            log.warn("Initial Firestore inquiry sync notice: {}", e.getMessage());
        }
    }
}
