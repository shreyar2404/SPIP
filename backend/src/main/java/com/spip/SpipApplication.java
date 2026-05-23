package com.spip;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Smart Plot Investment Platform - Main Application Entry Point
 *
 * This application provides a comprehensive platform for plot investment
 * including authentication, plot management, booking, payments, and analytics.
 */
@SpringBootApplication
@EnableScheduling
public class SpipApplication {

    public static void main(String[] args) {
        SpringApplication.run(SpipApplication.class, args);
        System.out.println("===========================================");
        System.out.println("  Smart Plot Investment Platform Started   ");
        System.out.println("  API running at: http://localhost:8080    ");
        System.out.println("===========================================");
    }
}
