package com.example.studybuddy.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "query_history")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class QueryHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String question;

    @Column(columnDefinition = "TEXT")
    private String response;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne
    @JoinColumn(name = "session_id")
    private ConversationSession session;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "difficulty_level")
    private String difficultyLevel; // easy, medium, hard

    @Column(name = "topic")
    private String topic;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}

