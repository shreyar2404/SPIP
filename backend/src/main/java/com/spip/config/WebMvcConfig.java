package com.spip.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;
import java.nio.file.Paths;

/**
 * Serve uploaded files (plot images, layouts, brochures) as static resources.
 * Files saved to ${file.upload.dir} become accessible at /api/uploads/**
 *
 * FIX: Added CORS header support for /uploads/** so <img> tags in the React
 * frontend (running on localhost:3000) can load images served from localhost:8080
 * without being blocked by the browser's cross-origin policy.
 */
@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Value("${file.upload.dir}")
    private String uploadDir;

    @Value("${cors.allowed.origins:http://localhost:3000}")
    private String allowedOrigins;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Resolve upload dir to absolute path so it works regardless of working directory
        Path uploadPath = Paths.get(uploadDir).toAbsolutePath().normalize();
        String resourceLocation = "file:" + uploadPath.toString() + "/";

        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(resourceLocation)
                .setCachePeriod(3600); // cache images for 1 hour
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        // Allow the React frontend to load images via <img src="http://localhost:8080/api/uploads/...">
        registry.addMapping("/uploads/**")
                .allowedOrigins(allowedOrigins.split(","))
                .allowedMethods("GET")
                .allowedHeaders("*");
    }
}
