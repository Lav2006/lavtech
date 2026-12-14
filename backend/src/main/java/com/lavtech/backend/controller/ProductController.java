package com.lavtech.backend.controller;

import com.lavtech.backend.model.Product;
import com.lavtech.backend.repository.ProductRepository;
import com.lavtech.backend.service.FirebaseSyncService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductRepository productRepository;
    private final FirebaseSyncService firebaseSyncService;

    private static final Map<String, String> CATEGORY_LABELS = Map.of(
            "cctv", "CCTV Cameras",
            "nvr", "NVR & DVR",
            "power", "Power Supply & PoE",
            "cables", "Cables & Accessories"
    );

    private static final Map<String, String> DEFAULT_IMAGES = Map.of(
            "cctv", "/assets/brand/cctv logo.jpg",
            "nvr", "/assets/brand/nvr.jpg",
            "power", "/assets/brand/true poe.jpg",
            "cables", "/assets/brand/cast6.jpeg"
    );

    public ProductController(ProductRepository productRepository,
                             FirebaseSyncService firebaseSyncService) {
        this.productRepository = productRepository;
        this.firebaseSyncService = firebaseSyncService;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllProducts() {
        List<Product> products = productRepository.findAllByOrderByCreatedAtDesc();
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", true);
        body.put("products", products);
        return ResponseEntity.ok(body);
    }

    @PostMapping
    @SuppressWarnings("unchecked")
    public ResponseEntity<Map<String, Object>> createProduct(@RequestBody Map<String, Object> payload) {
        String name = stringVal(payload.get("name"));
        String category = stringVal(payload.get("category"));
        String brand = stringVal(payload.get("brand"));
        String description = stringVal(payload.get("description"));
        String image = stringVal(payload.get("image"));
        String badge = stringVal(payload.get("badge"));

        if (name.isBlank() || category.isBlank() || brand.isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("success", false, "error", "Product name, category, and brand are required."));
        }

        List<String> formattedSpecs = new ArrayList<>();
        Object rawSpecs = payload.get("specs");
        if (rawSpecs instanceof List<?> list) {
            for (Object item : list) {
                if (item != null && !item.toString().isBlank()) {
                    formattedSpecs.add(item.toString().trim());
                }
            }
        } else if (rawSpecs instanceof String str) {
            for (String line : str.split("\\r?\\n")) {
                if (!line.isBlank()) {
                    formattedSpecs.add(line.trim());
                }
            }
        }

        if (formattedSpecs.isEmpty()) {
            formattedSpecs.add("100% Genuine Branded Hardware");
            formattedSpecs.add("Warranty Included");
        }

        Product product = new Product();
        product.setId("prod_" + System.currentTimeMillis());
        product.setName(name);
        product.setCategory(category);
        product.setCategoryLabel(CATEGORY_LABELS.getOrDefault(category, "Hardware Solutions"));
        product.setBrand(brand);
        product.setDescription(!description.isBlank() ? description : (name + " supplied and installed by Lav Tech."));
        product.setSpecs(formattedSpecs);
        product.setImage(!image.isBlank() ? image : DEFAULT_IMAGES.getOrDefault(category, "/assets/logo.png"));
        product.setBadge(!badge.isBlank() ? badge : "New");
        product.setCreatedAt(Instant.now().toString());

        Product saved = productRepository.save(product);
        firebaseSyncService.pushProductToFirestore(saved);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", true);
        body.put("message", "Product added to MySQL & synced to Firebase Cloud!");
        body.put("product", saved);
        return ResponseEntity.ok(body);
    }

    @DeleteMapping
    public ResponseEntity<Map<String, Object>> deleteProductByQuery(@RequestParam String id) {
        return removeProduct(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteProductByPath(@PathVariable String id) {
        return removeProduct(id);
    }

    private ResponseEntity<Map<String, Object>> removeProduct(String id) {
        if (id == null || id.isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("success", false, "error", "Product ID is required."));
        }
        if (productRepository.existsById(id)) {
            productRepository.deleteById(id);
        }
        firebaseSyncService.deleteProductFromFirestore(id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Product removed from MySQL & Firebase."));
    }

    private String stringVal(Object obj) {
        return obj != null ? obj.toString().trim() : "";
    }
}
