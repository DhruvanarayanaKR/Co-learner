package com.example.studybuddy.repository;

import com.example.studybuddy.entity.StudySession;
import com.example.studybuddy.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public interface StudySessionRepository extends JpaRepository<StudySession, Long> {

    List<StudySession> findByUserAndStudyDateBetween(User user, LocalDate startDate, LocalDate endDate);

    List<StudySession> findByUserAndStudyDate(User user, LocalDate studyDate);

    @Query("SELECT SUM(s.hoursStudied) FROM StudySession s WHERE s.user = :user AND s.studyDate BETWEEN :startDate AND :endDate")
    Double getTotalHoursInRange(@Param("user") User user, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT s FROM StudySession s WHERE s.user = :user ORDER BY s.createdAt DESC LIMIT 1")
    StudySession getLastStudySession(@Param("user") User user);

    List<StudySession> findByUserOrderByCreatedAtDesc(User user);

    @Query("SELECT COUNT(DISTINCT s.studyDate) FROM StudySession s WHERE s.user = :user AND s.studyDate BETWEEN :startDate AND :endDate")
    Long getStudyDaysCount(@Param("user") User user, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
}

