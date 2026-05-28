package com.example.studybuddy.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChallengeCompletionDTO {
    private Long challengeId;
    private Integer reward;
    private String message;
    private Boolean success;
}

