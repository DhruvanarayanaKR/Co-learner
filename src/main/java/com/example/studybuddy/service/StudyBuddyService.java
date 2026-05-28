package com.example.studybuddy.service;


import com.example.studybuddy.entity.QueryHistory;
import com.example.studybuddy.repository.QueryHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.json.JSONObject;
import org.json.JSONArray;

import java.util.*;

@Service
@RequiredArgsConstructor
public class StudyBuddyService {

    private final QueryHistoryRepository repository;

    @Value("${groq.api.key}")
    private String apiKey;



    public String askAI(String question){

        // STEP 1: Build context (your personalization feature)
        String contextPrompt = buildContext(question);

        // STEP 2: Call LLM (no manual JSON building now)
        String response = callLLM(contextPrompt);

        // STEP 3: Save conversation (learning feature)
        QueryHistory history = new QueryHistory();
        history.setQuestion(question);
        history.setResponse(response);

        repository.save(history);

        return response;
    }
    private String buildContext(String question){

        List<QueryHistory> history = repository.findTop5ByOrderByIdDesc();

        StringBuilder context = new StringBuilder();

        context.append("You are a helpful study assistant.\n");

        for(QueryHistory q : history){
            context.append("User: ").append(q.getQuestion()).append("\n");
            context.append("AI: ").append(q.getResponse()).append("\n");
        }

        context.append("User: ").append(question);

        return context.toString();
    }
    private String callLLM(String contextPrompt){

        RestTemplate restTemplate = new RestTemplate();

        String url = "https://api.groq.com/openai/v1/chat/completions";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Authorization", "Bearer " + apiKey); // use properties

        // ✅ BUILD BODY USING MAP (IMPORTANT FIX)
        Map<String, Object> body = new HashMap<>();
        body.put("model", "llama-3.1-8b-instant");

        List<Map<String, String>> messages = new ArrayList<>();

        Map<String, String> message = new HashMap<>();
        message.put("role", "user");
        message.put("content", contextPrompt);

        messages.add(message);

        body.put("messages", messages);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

        ResponseEntity<String> response = restTemplate.exchange(
                url,
                HttpMethod.POST,
                entity,
                String.class
        );

        JSONObject json = new JSONObject(response.getBody());
        JSONArray choices = json.getJSONArray("choices");

        return choices.getJSONObject(0)
                .getJSONObject("message")
                .getString("content");
    }

    public List<QueryHistory> history() {
        return repository.findAll();
    }
}
