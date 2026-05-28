package com.example.studybuddy.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudySessionDTO {
    private Long id;
    private String subject;
    private Integer durationMinutes;
    private Double hoursStudied;
    private String studyDate;
    private String startTime;
}

