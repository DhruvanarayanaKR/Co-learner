package com.example.studybuddy.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.studybuddy.model.QueryHistory;

public interface QueryHistoryRepository extends JpaRepository<QueryHistory, Long> {
}