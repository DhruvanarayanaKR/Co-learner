package com.example.studybuddy.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "daily_challenges")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DailyChallenge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "type")
    private ChallengeType type; // POMODORO, MEMORY_PALACE, EXTERNAL

    @Column(name = "external_url", length = 500)
    private String externalUrl;

    @Column(name = "is_active", columnDefinition = "BOOLEAN DEFAULT TRUE")
    private Boolean isActive = true;

    @Column(name = "icon_emoji")
    private String iconEmoji;

    @Column(name = "difficulty")
    private String difficulty; // EASY, MEDIUM, HARD

    @Column(name = "reward_points")
    private Integer rewardPoints = 10;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public enum ChallengeType {
        POMODORO,
        MEMORY_PALACE,
        EXTERNAL
    }
}

