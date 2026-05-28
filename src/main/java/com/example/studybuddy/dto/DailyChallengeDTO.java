package com.example.studybuddy.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DailyChallengeDTO {
    private Long id;
    private String name;
    private String description;
    private String type;
    private String externalUrl;
    private String iconEmoji;
    private String difficulty;
    private Integer rewardPoints;
    private Boolean isCompleted;
}

