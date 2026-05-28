package com.example.studybuddy.repository;

import com.example.studybuddy.entity.ConversationSession;
import com.example.studybuddy.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ConversationSessionRepository extends JpaRepository<ConversationSession, Long> {
    Optional<ConversationSession> findBySessionId(String sessionId);
    List<ConversationSession> findByUserOrderByCreatedAtDesc(User user);
    List<ConversationSession> findByUserAndTopicOrderByCreatedAtDesc(User user, String topic);
}

