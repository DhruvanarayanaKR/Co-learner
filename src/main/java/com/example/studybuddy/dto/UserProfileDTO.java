package com.example.studybuddy.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileDTO {
    private Long id;
    private String displayName;
    private String email;
    private String learningStyle;
    private Integer totalQuestionsAsked;
    private Integer totalQuizzesTaken;
    private Double averageQuizScore;
    private Double totalStudyHours;
    private Integer currentStreak;
}

