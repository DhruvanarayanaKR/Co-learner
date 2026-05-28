package com.example.studybuddy.service;

import com.example.studybuddy.dto.AuthResponse;
import com.example.studybuddy.dto.LoginRequest;
import com.example.studybuddy.dto.SignupRequest;
import com.example.studybuddy.entity.User;
import com.example.studybuddy.entity.UserProfile;
import com.example.studybuddy.repository.UserRepository;
import com.example.studybuddy.repository.UserProfileRepository;
import com.example.studybuddy.security.JwtProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtProvider jwtProvider;

    @Transactional
    public AuthResponse signup(SignupRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        // Create user
        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setDisplayName(request.getDisplayName() != null ? request.getDisplayName() : "Student");
        User savedUser = userRepository.save(user);

        // Create user profile
        UserProfile profile = new UserProfile();
        profile.setUser(savedUser);
        profile.setLearningStyle(request.getLearningStyle() != null ? request.getLearningStyle() : "visual");
        userProfileRepository.save(profile);

        // Generate token
        String token = jwtProvider.generateToken(savedUser.getEmail(), savedUser.getId());

        return new AuthResponse(token, "User registered successfully", savedUser.getId(),
                savedUser.getEmail(), savedUser.getDisplayName());
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        String token = jwtProvider.generateToken(user.getEmail(), user.getId());
        return new AuthResponse(token, "Login successful", user.getId(), user.getEmail(), user.getDisplayName());
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}

