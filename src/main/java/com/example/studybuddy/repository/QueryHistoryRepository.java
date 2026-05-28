package com.example.studybuddy.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.studybuddy.entity.QueryHistory;

import java.util.List;

public interface QueryHistoryRepository extends JpaRepository<QueryHistory, Long> {
    List<QueryHistory> findTop5ByOrderByIdDesc();
}
