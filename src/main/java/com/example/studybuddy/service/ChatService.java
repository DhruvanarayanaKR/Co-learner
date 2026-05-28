package com.example.studybuddy.service;

import org.springframework.stereotype.Service;

@Service
public class ChatService {

    private final GroqService groqService;

    public ChatService(GroqService groqService) {
        this.groqService = groqService;
    }

    public String ask(String input) {

        String prompt = """
You are a study assistant.

STRICT RULES:
- DO NOT generate quizzes
- DO NOT return JSON
- ONLY explain clearly in plain text

Explain:
""" + input;

        return groqService.callLLM(prompt);
    }
}