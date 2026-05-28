package com.example.studybuddy.repository;

import com.example.studybuddy.entity.StudyStreak;
import com.example.studybuddy.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StudyStreakRepository extends JpaRepository<StudyStreak, Long> {

    Optional<StudyStreak> findByUser(User user);

    Optional<StudyStreak> findByUserId(Long userId);
}

