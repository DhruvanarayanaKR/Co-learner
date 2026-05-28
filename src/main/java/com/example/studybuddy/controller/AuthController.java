package com.example.studybuddy.controller;

import com.example.studybuddy.dto.AuthResponse;
import com.example.studybuddy.dto.LoginRequest;
import com.example.studybuddy.dto.SignupRequest;
import com.example.studybuddy.dto.UserProfileDTO;
import com.example.studybuddy.entity.User;
import com.example.studybuddy.entity.UserProfile;
import com.example.studybuddy.repository.UserProfileRepository;
import com.example.studybuddy.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final UserProfileRepository userProfileRepository;

    @PostMapping("/signup")
    public ResponseEntity<AuthResponse> signup(@RequestBody SignupRequest request) {
        return ResponseEntity.ok(authService.signup(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/me")
    public ResponseEntity<UserProfileDTO> getCurrentUser(Authentication authentication) {
        String email = (String) authentication.getPrincipal();
        User user = authService.getUserByEmail(email);
        UserProfile profile = user.getProfile();

        UserProfileDTO dto = new UserProfileDTO(
            user.getId(),
            user.getDisplayName(),
            user.getEmail(),
            profile.getLearningStyle(),
            profile.getTotalQuestionsAsked(),
            profile.getTotalQuizzesTaken(),
            profile.getAverageQuizScore(),
            profile.getTotalStudyHours(),
            profile.getCurrentStreak()
        );

        return ResponseEntity.ok(dto);
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("StudyBuddy API is running!");
    }
}

