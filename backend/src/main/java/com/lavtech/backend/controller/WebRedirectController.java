package com.lavtech.backend.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class WebRedirectController {

    private static final String FRONTEND_URL = "http://localhost:8081";

    @GetMapping("/")
    public String redirectRoot() {
        return "redirect:" + FRONTEND_URL + "/";
    }

    @GetMapping("/ram")
    public String redirectRam() {
        return "redirect:" + FRONTEND_URL + "/ram";
    }

    @GetMapping("/admin")
    public String redirectAdmin() {
        return "redirect:" + FRONTEND_URL + "/ram";
    }

    @GetMapping("/products")
    public String redirectProducts() {
        return "redirect:" + FRONTEND_URL + "/products";
    }

    @GetMapping("/about")
    public String redirectAbout() {
        return "redirect:" + FRONTEND_URL + "/about";
    }

    @GetMapping("/contact")
    public String redirectContact() {
        return "redirect:" + FRONTEND_URL + "/contact";
    }
}
