package com.example.studybuddy.repository;

import com.example.studybuddy.entity.DailyChallenge;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DailyChallengeRepository extends JpaRepository<DailyChallenge, Long> {

    List<DailyChallenge> findByIsActiveTrue();

    List<DailyChallenge> findByTypeAndIsActiveTrue(DailyChallenge.ChallengeType type);
}

