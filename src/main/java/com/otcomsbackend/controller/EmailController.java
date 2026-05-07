package com.otcomsbackend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.otcomsbackend.service.EmailService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/email")
@RequiredArgsConstructor
public class EmailController {

    private final EmailService emailService;

    @GetMapping("/send")
    public String sendTest() {
        emailService.sendEmail("neelakantamramya01@gmail.com", "Test Email", "Hello from Spring Boot!");
        return "Email sent!";
    }
}