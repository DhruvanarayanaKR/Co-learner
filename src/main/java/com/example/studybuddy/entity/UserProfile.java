package com.example.studybuddy.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_profiles")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "learning_style")
    private String learningStyle; // visual, auditory, kinesthetic, reading

    @Column(name = "total_questions_asked")
    private Integer totalQuestionsAsked = 0;

    @Column(name = "total_quizzes_taken")
    private Integer totalQuizzesTaken = 0;

    @Column(name = "average_quiz_score")
    private Double averageQuizScore = 0.0;

    @Column(name = "total_study_hours")
    private Double totalStudyHours = 0.0;

    @Column(name = "current_streak")
    private Integer currentStreak = 0;

    @Column(name = "last_activity_date")
    private LocalDateTime lastActivityDate;

    @Column(name = "bio", length = 500)
    private String bio;

    @Column(name = "avatar_url")
    private String avatarUrl;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}

