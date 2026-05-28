package com.example.studybuddy.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class WeeklyProgressDTO {
    private Double hoursStudied;
    private Double weeklyGoal;
    private Double remaining;
    private Double progressPercentage;
    private Integer sessionsCompleted;
}

