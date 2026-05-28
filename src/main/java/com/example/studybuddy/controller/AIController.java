package com.example.studybuddy.controller;



import com.example.studybuddy.service.GroqService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class AIController {

    @Autowired
    private GroqService aiService;

    // ✅ NORMAL CHAT
    @PostMapping("/ask")
    public String ask(@RequestBody Map<String, String> body) {
        return aiService.getChatResponse(body.get("question"));
    }

    // ✅ QUIZ (SEPARATE ENDPOINT)
    @PostMapping("/quiz")
    public String quiz(@RequestBody Map<String, String> body) {
        String topic = body.get("topic");
        return aiService.getQuizResponse(topic);
    }
}
