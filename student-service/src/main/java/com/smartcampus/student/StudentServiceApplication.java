package com.smartcampus.student;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.context.annotation.Bean;
import org.springframework.lang.NonNull;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.Map;
import java.util.List;
import java.util.HashMap;

@SpringBootApplication
@RestController
public class StudentServiceApplication {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(@NonNull CorsRegistry registry) {
                registry.addMapping("/**")
                        .allowedOrigins("http://localhost:3000")
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                        .allowedHeaders("*")
                        .allowCredentials(true);
            }
        };
    }

    public static void main(String[] args) {
        SpringApplication.run(StudentServiceApplication.class, args);
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "healthy", "service", "student-service");
    }

    @GetMapping("/students/{id}")
    public Map<String, Object> getStudent(@PathVariable String id) {
        try {
            Integer studentId = Integer.parseInt(id);
            
            // Get all students and find the one with matching ID
            List<Map<String, Object>> allStudents = getAllStudents();
            
            for (Map<String, Object> student : allStudents) {
                if (student.get("id").equals(studentId)) {
                    return student;
                }
            }
            
            // If not found, return error
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Student not found");
            error.put("id", studentId);
            return error;
            
        } catch (NumberFormatException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Invalid student ID format");
            error.put("provided_id", id);
            return error;
        }
    }

    @GetMapping("/students")
    public List<Map<String, Object>> getAllStudents() {
        String sql = "SELECT id, name, email, status, created_at FROM student.students ORDER BY id";
        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            Map<String, Object> student = new HashMap<>();
            student.put("id", rs.getInt("id"));
            student.put("name", rs.getString("name"));
            student.put("email", rs.getString("email"));
            student.put("status", rs.getString("status"));
            student.put("created_at", rs.getTimestamp("created_at"));
            return student;
        });
    }

    @PostMapping("/students")
    public Map<String, Object> createStudent(@RequestBody Map<String, Object> student) {
        try {
            String sql = "INSERT INTO student.students (name, email, status) VALUES (?, ?, ?) RETURNING id, created_at";
            Map<String, Object> result = jdbcTemplate.queryForObject(sql, 
                (rs, rowNum) -> {
                    Map<String, Object> newStudent = new HashMap<>();
                    newStudent.put("id", rs.getInt("id"));
                    newStudent.put("created_at", rs.getTimestamp("created_at"));
                    return newStudent;
                }, student.get("name"), student.get("email"), "active");
            
            if (result != null) {
                student.put("id", result.get("id"));
                student.put("status", "active");
                student.put("created_at", result.get("created_at"));
            }
            return student;
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Failed to create student");
            error.put("message", e.getMessage());
            return error;
        }
    }
}