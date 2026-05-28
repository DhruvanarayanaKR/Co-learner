package com.example.studybuddy.service;

import com.example.studybuddy.dto.ChallengeCompletionDTO;
import com.example.studybuddy.dto.DailyChallengeDTO;
import com.example.studybuddy.entity.DailyChallenge;
import com.example.studybuddy.entity.User;
import com.example.studybuddy.entity.UserChallengeProgress;
import com.example.studybuddy.repository.DailyChallengeRepository;
import com.example.studybuddy.repository.UserChallengeProgressRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DailyChallengeService {

    private final DailyChallengeRepository dailyChallengeRepository;
    private final UserChallengeProgressRepository userChallengeProgressRepository;
    @PostConstruct
    public void init() {
        initializeDefaultChallenges();
    }

    /**
     * Get today's challenges with completion status
     */
    public List<DailyChallengeDTO> getTodaysChallenges(User user) {
        List<DailyChallenge> activeChallenges = dailyChallengeRepository.findByIsActiveTrue();
        
        // Shuffle challenges for variety
        Collections.shuffle(activeChallenges);

        // Get completed challenges for today
        List<UserChallengeProgress> completedToday = 
            userChallengeProgressRepository.findCompletedChallengesForDate(user, LocalDate.now());
        Set<Long> completedIds = completedToday.stream()
            .map(p -> p.getChallenge().getId())
            .collect(Collectors.toSet());

        // Convert to DTO with completion status
        return activeChallenges.stream()
            .map(challenge -> convertToDTO(challenge, completedIds.contains(challenge.getId())))
            .collect(Collectors.toList());
    }

    /**
     * Complete a challenge
     */
    public ChallengeCompletionDTO completeChallenge(User user, Long challengeId) {
        Optional<DailyChallenge> challengeOpt = dailyChallengeRepository.findById(challengeId);
        
        if (challengeOpt.isEmpty()) {
            return new ChallengeCompletionDTO(
                challengeId,
                0,
                "Challenge not found",
                false
            );
        }

        DailyChallenge challenge = challengeOpt.get();

        // Check if already completed today
        Optional<UserChallengeProgress> existing = 
            userChallengeProgressRepository.findByUserAndChallengeAndCompletedDate(
                user, challenge, LocalDate.now()
            );

        if (existing.isPresent() && existing.get().getStatus() == UserChallengeProgress.ChallengeStatus.COMPLETED) {
            return new ChallengeCompletionDTO(
                challengeId,
                0,
                "Already completed today!",
                false
            );
        }

        // Create or update progress
        UserChallengeProgress progress = existing.orElseGet(() -> {
            UserChallengeProgress newProgress = new UserChallengeProgress();
            newProgress.setUser(user);
            newProgress.setChallenge(challenge);
            return newProgress;
        });

        progress.setCompletedDate(LocalDateTime.now());
        progress.setStatus(UserChallengeProgress.ChallengeStatus.COMPLETED);
        progress.setReward(challenge.getRewardPoints());

        userChallengeProgressRepository.save(progress);

        return new ChallengeCompletionDTO(
            challengeId,
            challenge.getRewardPoints(),
            "Challenge completed! You earned " + challenge.getRewardPoints() + " points!",
            true
        );
    }

    /**
     * Skip a challenge
     */
    public void skipChallenge(User user, Long challengeId) {
        Optional<DailyChallenge> challengeOpt = dailyChallengeRepository.findById(challengeId);
        
        if (challengeOpt.isEmpty()) {
            return;
        }

        DailyChallenge challenge = challengeOpt.get();
        
        UserChallengeProgress progress = new UserChallengeProgress();
        progress.setUser(user);
        progress.setChallenge(challenge);
        progress.setCompletedDate(LocalDateTime.now());
        progress.setStatus(UserChallengeProgress.ChallengeStatus.SKIPPED);
        progress.setReward(0);

        userChallengeProgressRepository.save(progress);
    }

    /**
     * Get Pomodoro challenge details
     */
    public Map<String, Object> getPomodoroConfig() {
        Map<String, Object> config = new HashMap<>();
        config.put("focusDuration", 25); // minutes
        config.put("breakDuration", 5); // minutes
        config.put("sessionsPerSet", 4);
        config.put("longBreakDuration", 15); // after 4 sessions
        return config;
    }

    /**
     * Get challenges of specific type
     */
    public List<DailyChallengeDTO> getChallengesByType(User user, DailyChallenge.ChallengeType type) {
        List<DailyChallenge> challenges = dailyChallengeRepository.findByTypeAndIsActiveTrue(type);
        
        List<UserChallengeProgress> completedToday = 
            userChallengeProgressRepository.findCompletedChallengesForDate(user, LocalDate.now());
        Set<Long> completedIds = completedToday.stream()
            .map(p -> p.getChallenge().getId())
            .collect(Collectors.toSet());

        return challenges.stream()
            .map(challenge -> convertToDTO(challenge, completedIds.contains(challenge.getId())))
            .collect(Collectors.toList());
    }

    /**
     * Initialize default challenges if not exist
     */
    public void initializeDefaultChallenges() {
        if (dailyChallengeRepository.count() > 0) {
            return;
        }

        List<DailyChallenge> defaults = new ArrayList<>();

        // ============================
// POMODORO (UNCHANGED)
// ============================
        DailyChallenge pomodoro = new DailyChallenge();
        pomodoro.setName("Pomodoro Power Hour");
        pomodoro.setDescription("Complete 2 pomodoro sessions (50 mins total) to build focus");
        pomodoro.setType(DailyChallenge.ChallengeType.POMODORO);
        pomodoro.setIconEmoji("🍅");
        pomodoro.setDifficulty("EASY");
        pomodoro.setRewardPoints(15);
        pomodoro.setIsActive(true);
        defaults.add(pomodoro);

// ============================
// MEMORY / REFLEX GAME
// ============================
        DailyChallenge reflex = new DailyChallenge();
        reflex.setName("Reaction Time Challenge");
        reflex.setDescription("Test and improve your reaction speed");
        reflex.setType(DailyChallenge.ChallengeType.EXTERNAL);
        reflex.setExternalUrl("https://humanbenchmark.com");
        reflex.setIconEmoji("⚡");
        reflex.setDifficulty("EASY");
        reflex.setRewardPoints(15);
        reflex.setIsActive(true);
        defaults.add(reflex);

// ============================
// MEMORY TRAINING
// ============================
        DailyChallenge memory = new DailyChallenge();
        memory.setName("Brain Training");
        memory.setDescription("Boost memory, attention, and flexibility");
        memory.setType(DailyChallenge.ChallengeType.EXTERNAL);
        memory.setExternalUrl("https://www.lumosity.com/en/games");
        memory.setIconEmoji("🧠");
        memory.setDifficulty("MEDIUM");
        memory.setRewardPoints(20);
        memory.setIsActive(true);
        defaults.add(memory);

// ============================
// VOCABULARY GAME
// ============================
        DailyChallenge vocab = new DailyChallenge();
        vocab.setName("Vocabulary Builder Game");
        vocab.setDescription("Play word games and learn new vocabulary");
        vocab.setType(DailyChallenge.ChallengeType.EXTERNAL);
        vocab.setExternalUrl("https://www.vocabulary.com");
        vocab.setIconEmoji("📖");
        vocab.setDifficulty("EASY");
        vocab.setRewardPoints(10);
        vocab.setIsActive(true);
        defaults.add(vocab);

// ============================
// SPEED READING
// ============================
        DailyChallenge speedRead = new DailyChallenge();
        speedRead.setName("Speed Reading Challenge");
        speedRead.setDescription("Increase reading speed using RSVP technique");
        speedRead.setType(DailyChallenge.ChallengeType.EXTERNAL);
        speedRead.setExternalUrl("https://www.spreeder.com/app.php");
        speedRead.setIconEmoji("⚡");
        speedRead.setDifficulty("MEDIUM");
        speedRead.setRewardPoints(15);
        speedRead.setIsActive(true);
        defaults.add(speedRead);

// ============================
// LOGIC + PROBLEM SOLVING
// ============================
        DailyChallenge logic = new DailyChallenge();
        logic.setName("Logic Puzzle Challenge");
        logic.setDescription("Solve interactive logic and reasoning problems");
        logic.setType(DailyChallenge.ChallengeType.EXTERNAL);
        logic.setExternalUrl("https://brilliant.org/practice/");
        logic.setIconEmoji("🧩");
        logic.setDifficulty("HARD");
        logic.setRewardPoints(25);
        logic.setIsActive(true);
        defaults.add(logic);


        dailyChallengeRepository.saveAll(defaults);
    }
    private DailyChallengeDTO convertToDTO(DailyChallenge challenge, Boolean isCompleted) {
        return new DailyChallengeDTO(
            challenge.getId(),
            challenge.getName(),
            challenge.getDescription(),
            challenge.getType() != null ? challenge.getType().toString() : null,
            challenge.getExternalUrl(),
            challenge.getIconEmoji(),
            challenge.getDifficulty(),
            challenge.getRewardPoints(),
            isCompleted
        );
    }
}

