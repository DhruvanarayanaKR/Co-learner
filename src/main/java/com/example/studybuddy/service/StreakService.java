package com.example.studybuddy.service;

import com.example.studybuddy.dto.StreakStatusDTO;
import com.example.studybuddy.entity.StudySession;
import com.example.studybuddy.entity.StudyStreak;
import com.example.studybuddy.entity.User;
import com.example.studybuddy.repository.StudySessionRepository;
import com.example.studybuddy.repository.StudyStreakRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

@Service
@RequiredArgsConstructor
public class StreakService {

    private final StudyStreakRepository studyStreakRepository;
    private final StudySessionRepository studySessionRepository;

    private static final Integer MINIMUM_STUDY_DURATION = 30; // minutes

    /**
     * Update user streak after a study session
     */
    public StreakStatusDTO updateStreak(User user) {
        StudyStreak streak = studyStreakRepository.findByUser(user).orElseGet(() -> {
            StudyStreak newStreak = new StudyStreak();
            newStreak.setUser(user);
            newStreak.setCurrentStreak(0);
            newStreak.setLongestStreak(0);
            return newStreak;
        });

        LocalDate today = LocalDate.now();
        LocalDate lastStudyDate = streak.getLastStudyDate();

        // Get today's total study time
        Double todayHours = studySessionRepository.getTotalHoursInRange(user, today, today);
        Integer todayMinutes = todayHours != null ? (int)(todayHours * 60) : 0;

        if (todayMinutes >= MINIMUM_STUDY_DURATION) {
            if (lastStudyDate == null) {
                // First study day
                streak.setCurrentStreak(1);
            } else if (lastStudyDate.equals(today)) {
                // Already studied today, don't increment
            } else if (lastStudyDate.equals(today.minusDays(1))) {
                // Consecutive day
                streak.setCurrentStreak(streak.getCurrentStreak() + 1);
            } else {
                // Streak broken
                streak.setCurrentStreak(1);
            }

            streak.setLastStudyDate(today);

            // Update longest streak
            if (streak.getCurrentStreak() > streak.getLongestStreak()) {
                streak.setLongestStreak(streak.getCurrentStreak());
            }
        }

        StudyStreak saved = studyStreakRepository.save(streak);
        return convertToDTO(saved);
    }

    /**
     * Get current streak status
     */
    public StreakStatusDTO getStreakStatus(User user) {
        StudyStreak streak = studyStreakRepository.findByUser(user).orElseGet(() -> {
            StudyStreak newStreak = new StudyStreak();
            newStreak.setUser(user);
            newStreak.setCurrentStreak(0);
            newStreak.setLongestStreak(0);
            return newStreak;
        });

        // Check if streak should be reset due to missed day
        if (streak.getLastStudyDate() != null) {
            LocalDate yesterday = LocalDate.now().minusDays(1);
            if (streak.getLastStudyDate().isBefore(yesterday)) {
                streak.setCurrentStreak(0);
                studyStreakRepository.save(streak);
            }
        }

        return convertToDTO(streak);
    }

    /**
     * Manually reset streak (e.g., user didn't study for 2+ days)
     */
    public void checkAndResetStreakIfNeeded(User user) {
        StudyStreak streak = studyStreakRepository.findByUser(user).orElse(null);
        if (streak == null) return;

        if (streak.getLastStudyDate() != null) {
            LocalDate yesterday = LocalDate.now().minusDays(1);
            if (streak.getLastStudyDate().isBefore(yesterday)) {
                streak.setCurrentStreak(0);
                studyStreakRepository.save(streak);
            }
        }
    }

    private StreakStatusDTO convertToDTO(StudyStreak streak) {
        Boolean isStreakActive = false;
        String message = "Start studying to build a streak!";

        if (streak.getLastStudyDate() != null) {
            LocalDate today = LocalDate.now();
            if (streak.getLastStudyDate().equals(today)) {
                isStreakActive = true;
                message = "Great job! Keep it up!";
            } else if (streak.getLastStudyDate().equals(today.minusDays(1))) {
                isStreakActive = true;
                message = "Don't break the streak! Study today!";
            }
        }

        return new StreakStatusDTO(
            streak.getCurrentStreak() != null ? streak.getCurrentStreak() : 0,
            streak.getLongestStreak() != null ? streak.getLongestStreak() : 0,
            streak.getLastStudyDate() != null ? streak.getLastStudyDate().toString() : null,
            isStreakActive,
            message
        );
    }
}

