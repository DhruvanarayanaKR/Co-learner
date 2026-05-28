package com.example.studybuddy.controller;

import com.example.studybuddy.dto.ChallengeCompletionDTO;
import com.example.studybuddy.dto.DailyChallengeDTO;
import com.example.studybuddy.entity.DailyChallenge;
import com.example.studybuddy.entity.User;
import com.example.studybuddy.service.DailyChallengeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/challenges")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class DailyChallengeController {

    private final DailyChallengeService dailyChallengeService;

    /**
     * Initialize default challenges (call once on startup)
     */
    @PostMapping("/init")
    public ResponseEntity<?> initializeChallenges() {
        try {
            dailyChallengeService.initializeDefaultChallenges();
            return ResponseEntity.ok(Map.of("message", "Challenges initialized successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Get today's challenges for current user
     */
    @GetMapping("/today")
    public ResponseEntity<?> getTodaysChallenges(Authentication auth) {
        try {
            // For testing, create a dummy user if not authenticated
            User user = null;
            if (auth != null) {
                user = (User) auth.getPrincipal();
            } else {
                // Create a dummy user for testing
                user = new User();
                user.setId(1L); // Dummy user ID
                user.setEmail("testuser@example.com");
            }

            List<DailyChallengeDTO> challenges = dailyChallengeService.getTodaysChallenges(user);
            return ResponseEntity.ok(challenges);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Complete a challenge
     */
    @PostMapping("/{challengeId}/complete")
    public ResponseEntity<?> completeChallenge(
            @PathVariable Long challengeId,
            Authentication auth) {
        try {
            // For testing, create a dummy user if not authenticated
            User user = null;
            if (auth != null) {
                user = (User) auth.getPrincipal();
            } else {
                // Create a dummy user for testing
                user = new User();
                user.setId(1L); // Dummy user ID
                user.setEmail("testuser@example.com");
            }

            ChallengeCompletionDTO result = dailyChallengeService.completeChallenge(user, challengeId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Skip a challenge
     */
    @PostMapping("/{challengeId}/skip")
    public ResponseEntity<?> skipChallenge(
            @PathVariable Long challengeId,
            Authentication auth) {
        try {
            // For testing, create a dummy user if not authenticated
            User user = null;
            if (auth != null) {
                user = (User) auth.getPrincipal();
            } else {
                // Create a dummy user for testing
                user = new User();
                user.setId(1L); // Dummy user ID
                user.setEmail("testuser@example.com");
            }

            dailyChallengeService.skipChallenge(user, challengeId);
            return ResponseEntity.ok(Map.of("message", "Challenge skipped"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Get Pomodoro configuration
     */
    @GetMapping("/pomodoro-config")
    public ResponseEntity<?> getPomodoroConfig() {
        try {
            Map<String, Object> config = dailyChallengeService.getPomodoroConfig();
            return ResponseEntity.ok(config);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Get challenges by type
     */
    @GetMapping("/type/{type}")
    public ResponseEntity<?> getChallengesByType(
            @PathVariable String type,
            Authentication auth) {
        try {
            // For testing, create a dummy user if not authenticated
            User user = null;
            if (auth != null) {
                user = (User) auth.getPrincipal();
            } else {
                // Create a dummy user for testing
                user = new User();
                user.setId(1L); // Dummy user ID
                user.setEmail("testuser@example.com");
            }

            DailyChallenge.ChallengeType challengeType = DailyChallenge.ChallengeType.valueOf(type.toUpperCase());
            List<DailyChallengeDTO> challenges = dailyChallengeService.getChallengesByType(user, challengeType);
            return ResponseEntity.ok(challenges);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
