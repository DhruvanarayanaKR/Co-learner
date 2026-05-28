package com.example.studybuddy.controller;

import com.example.studybuddy.dto.StreakStatusDTO;
import com.example.studybuddy.entity.User;
import com.example.studybuddy.service.StreakService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/streak")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class StreakController {

    private final StreakService streakService;

    /**
     * Get streak status for current user
     */
    @GetMapping("/status")
    public ResponseEntity<?> getStreakStatus(Authentication auth) {
        try {
            User user = (User) auth.getPrincipal();
            StreakStatusDTO status = streakService.getStreakStatus(user);
            return ResponseEntity.ok(status);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Update streak (called after study session)
     */
    @PostMapping("/update")
    public ResponseEntity<?> updateStreak(Authentication auth) {
        try {
            User user = (User) auth.getPrincipal();
            StreakStatusDTO status = streakService.updateStreak(user);
            return ResponseEntity.ok(status);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}

