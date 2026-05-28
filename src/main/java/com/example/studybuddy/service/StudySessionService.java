package com.example.studybuddy.service;

import com.example.studybuddy.dto.StudySessionDTO;
import com.example.studybuddy.dto.WeeklyProgressDTO;
import com.example.studybuddy.entity.StudySession;
import com.example.studybuddy.entity.User;
import com.example.studybuddy.repository.StudySessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudySessionService {

    private final StudySessionRepository studySessionRepository;

    private static final Double WEEKLY_GOAL_HOURS = 25.0;

    /**
     * Record a new study session
     */
    public StudySessionDTO recordStudySession(User user, String subject, Integer durationMinutes) {
        StudySession session = new StudySession();
        session.setUser(user);
        session.setSubject(subject);
        session.setStartTime(LocalDateTime.now());
        session.setDurationMinutes(durationMinutes);
        session.setHoursStudied(durationMinutes / 60.0);
        session.setStudyDate(LocalDate.now());

        StudySession saved = studySessionRepository.save(session);
        return convertToDTO(saved);
    }

    /**
     * Get weekly study progress (hours studied vs goal)
     */
    public WeeklyProgressDTO getWeeklyProgress(User user) {
        LocalDate now = LocalDate.now();
        LocalDate weekStart = now.with(TemporalAdjusters.previousOrSame(java.time.DayOfWeek.MONDAY));
        LocalDate weekEnd = now.with(TemporalAdjusters.nextOrSame(java.time.DayOfWeek.SUNDAY));

        Double hoursStudied = studySessionRepository.getTotalHoursInRange(user, weekStart, weekEnd);
        if (hoursStudied == null) {
            hoursStudied = 0.0;
        }

        Long sessionsCount = studySessionRepository.getStudyDaysCount(user, weekStart, weekEnd);

        double remaining = Math.max(0, WEEKLY_GOAL_HOURS - hoursStudied);
        double progressPercentage = (hoursStudied / WEEKLY_GOAL_HOURS) * 100;

        return new WeeklyProgressDTO(
            hoursStudied,
            WEEKLY_GOAL_HOURS,
            remaining,
            Math.min(progressPercentage, 100.0),
            sessionsCount != null ? sessionsCount.intValue() : 0
        );
    }

    /**
     * Get today's study sessions
     */
    public List<StudySessionDTO> getTodaySessions(User user) {
        List<StudySession> sessions = studySessionRepository.findByUserAndStudyDate(user, LocalDate.now());
        return sessions.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    /**
     * Get all study sessions for a user
     */
    public List<StudySessionDTO> getAllSessions(User user) {
        List<StudySession> sessions = studySessionRepository.findByUserOrderByCreatedAtDesc(user);
        return sessions.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    /**
     * Get total hours studied
     */
    public Double getTotalHoursStudied(User user) {
        List<StudySession> sessions = studySessionRepository.findByUserOrderByCreatedAtDesc(user);
        return sessions.stream()
            .mapToDouble(s -> s.getHoursStudied() != null ? s.getHoursStudied() : 0)
            .sum();
    }

    private StudySessionDTO convertToDTO(StudySession session) {
        return new StudySessionDTO(
            session.getId(),
            session.getSubject(),
            session.getDurationMinutes(),
            session.getHoursStudied(),
            session.getStudyDate() != null ? session.getStudyDate().toString() : null,
            session.getStartTime() != null ? session.getStartTime().toString() : null
        );
    }
}

