package com.example.studybuddy.repository;

import com.example.studybuddy.entity.UserChallengeProgress;
import com.example.studybuddy.entity.User;
import com.example.studybuddy.entity.DailyChallenge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface UserChallengeProgressRepository extends JpaRepository<UserChallengeProgress, Long> {

    @Query("SELECT ucp FROM UserChallengeProgress ucp WHERE ucp.user = :user AND CAST(ucp.completedDate AS date) = :date AND ucp.status = 'COMPLETED'")
    List<UserChallengeProgress> findCompletedChallengesForDate(@Param("user") User user, @Param("date") LocalDate date);

    @Query("SELECT ucp FROM UserChallengeProgress ucp WHERE ucp.user = :user AND CAST(ucp.completedDate AS date) = :date")
    List<UserChallengeProgress> findChallengeProgressForDate(@Param("user") User user, @Param("date") LocalDate date);

    Optional<UserChallengeProgress> findByUserAndChallengeAndCompletedDate(User user, DailyChallenge challenge, LocalDate completedDate);

    List<UserChallengeProgress> findByUserAndStatusOrderByCompletedDateDesc(User user, UserChallengeProgress.ChallengeStatus status);

    @Query("SELECT COUNT(ucp) FROM UserChallengeProgress ucp WHERE ucp.user = :user AND ucp.status = 'COMPLETED' AND CAST(ucp.completedDate AS date) = :date")
    Long countCompletedChallengesForDate(@Param("user") User user, @Param("date") LocalDate date);
}

