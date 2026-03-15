package com.example.studybuddy.controller;

import com.example.studybuddy.model.QueryHistory;
import com.example.
        studybuddy.service.StudyBuddyService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
public class StudyBuddyController {

    private final StudyBuddyService service;



    @PostMapping("/ask")
    public String ask(@RequestBody String question) {
        return service.askAI(question);
    }

    @GetMapping("/history")
    public List<QueryHistory> history() {
        return service.history();
    }
}
