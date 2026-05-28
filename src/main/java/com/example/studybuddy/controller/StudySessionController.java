package com.example.studybuddy.controller;

import com.example.studybuddy.dto.StudySessionDTO;
import com.example.studybuddy.dto.WeeklyProgressDTO;
import com.example.studybuddy.entity.User;
import com.example.studybuddy.service.StudySessionService;
import com.example.studybuddy.service.StreakService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/study-sessions")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class StudySessionController {

    private final StudySessionService studySessionService;
    private final StreakService streakService;

    /**
     * Record a new study session
     */
    @PostMapping("/record")
    public ResponseEntity<?> recordSession(
            @RequestBody Map<String, Object> body,
            Authentication auth) {
        try {
            User user = (User) auth.getPrincipal();
            String subject = (String) body.get("subject");
            Integer duration = ((Number) body.get("durationMinutes")).intValue();

            StudySessionDTO session = studySessionService.recordStudySession(user, subject, duration);
            
            // Update streak
            streakService.updateStreak(user);

            return ResponseEntity.ok(session);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Get weekly progress
     */
    @GetMapping("/weekly")
    public ResponseEntity<?> getWeeklyProgress(Authentication auth) {
        try {
            User user = (User) auth.getPrincipal();
            WeeklyProgressDTO progress = studySessionService.getWeeklyProgress(user);
            return ResponseEntity.ok(progress);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Get today's sessions
     */
    @GetMapping("/today")
    public ResponseEntity<?> getTodaysSessions(Authentication auth) {
        try {
            User user = (User) auth.getPrincipal();
            List<StudySessionDTO> sessions = studySessionService.getTodaySessions(user);
            return ResponseEntity.ok(sessions);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Get all sessions
     */
    @GetMapping("/all")
    public ResponseEntity<?> getAllSessions(Authentication auth) {
        try {
            User user = (User) auth.getPrincipal();
            List<StudySessionDTO> sessions = studySessionService.getAllSessions(user);
            return ResponseEntity.ok(sessions);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Get total hours studied
     */
    @GetMapping("/total-hours")
    public ResponseEntity<?> getTotalHours(Authentication auth) {
        try {
            User user = (User) auth.getPrincipal();
            Double totalHours = studySessionService.getTotalHoursStudied(user);
            return ResponseEntity.ok(Map.of("totalHours", totalHours));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}

