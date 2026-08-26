<img width="1905" height="912" alt="Screenshot 2026-08-26 074000" src="https://github.com/user-attachments/assets/74e506b4-4500-475f-88f7-7a8d2b96fbb8" />
<img width="1871" height="867" alt="Screenshot 2026-08-26 073209" src="https://github.com/user-attachments/assets/a5c69011-f70a-4191-98eb-e27f8c6c9c68" />
<img width="1857" height="895" alt="Screenshot 2026-08-26 073135" src="https://github.com/user-attachments/assets/e1ea8b65-4407-46fd-8464-3134e59e269c" />
# 🎓 StudyBuddy AI - Personalized AI Learning Platform

## Vision

StudyBuddy AI is an ambitious, **startup-ready** learning platform that combines the power of AI with adaptive learning, multimodal content processing, and comprehensive analytics. It's designed to be a **next-gen alternative to Notion AI, Khan Academy, and Duolingo** with built-in LLM memory and personalization.

### Core Features (Implemented & Planned)

✅ **Phase 1: Modern UI/UX** - Futuristic, responsive React frontend with glassmorphism effects  
✅ **Phase 2: Personalized AI Memory** - User profiles, learning style detection, conversation memory  
🚀 **Phase 3: Multimodal Input** - PDF & image recognition with Spring AI  
🚀 **Phase 4: Multi-Model LLM** - Support for Groq, OpenAI, Claude, Gemini  
🚀 **Phase 5: Learning Analytics** - Comprehensive progress tracking & adaptive difficulty  
🚀 **Phase 6: Advanced Features** - Story-based teaching, visual generation, smart quizzes  
🚀 **Phase 7: Productivity Suite** - Study scheduling, notifications, goals, milestones  

---

## Tech Stack

### Frontend
- **React 18** + TypeScript - Modern, responsive UI
- **Tailwind CSS** - Utility-first styling with glassmorphism
- **Framer Motion** - Smooth animations
- **Zustand** - Lightweight state management
- **Recharts** - Data visualization
- **Axios** - API communication

### Backend
- **Spring Boot 4.0.3** - Enterprise Java framework
- **Spring Security** - JWT-based authentication
- **Spring AI** - LLM & multimodal support
- **Spring Data JPA** - Database abstraction
- **H2 Database** - Development (PostgreSQL for production)
- **Maven** - Build automation

---

## Getting Started

### Prerequisites
- **Java 17+**
- **Node.js 18+** & npm
- **Maven 3.8+**
- API Key for Groq (free tier available)

###  Installation & Setup

#### 1. Backend Setup

```bash
# Navigate to project root
cd studybuddy

# Update API keys in application.properties
# src/main/resources/application.properties
# Replace: groq.api.key=YOUR_KEY_HERE

# Build backend
mvn clean install

# Run backend (default port: 8080)
mvn spring-boot:run
```

#### 2. Frontend Setup

```bash
# Install dependencies
cd studybuddy-frontend
npm install

# Start development server (default port: 3000)
npm start

# Backend proxy configured: /api/* -> http://localhost:8080/api/*
```

#### 3. Access Application
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:8080
- **API Docs**: http://localhost:8080/swagger-ui.html
- **H2 Console**: http://localhost:8080/h2-console

---

## Project Structure

```
studybuddy/
├── src/main/java/com/example/studybuddy/
│   ├── config/              # Spring configurations (CORS, Security)
│   ├── controller/          # REST APIs (Auth, Quiz, Chat, Analytics)
│   ├── service/             # Business logic
│   ├── entity/              # JPA entities (User, Profile, Session)
│   ├── dto/                 # Data transfer objects
│   ├── repository/          # Database access layer
│   ├── security/            # JWT & authentication
│   └── exception/           # Custom exceptions
├── src/main/resources/
│   ├── application.properties
│   └── static/index.html    # Legacy (replaced by React)
├── studybuddy-frontend/
│   ├── src/
│   │   ├── pages/           # Page components (Chat, Analytics, Settings)
│   │   ├── components/      # Reusable components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── store/           # Zustand store
│   │   ├── services/        # API client
│   │   ├── App.tsx          # Main app component
│   │   └── index.tsx        # Entry point
│   ├── public/
│   └── tailwind.config.js
├── pom.xml                  # Maven dependencies
└── README.md
```

---

## API Endpoints

### Authentication
```
POST   /api/auth/signup        - Register new user
POST   /api/auth/login         - Login & get JWT token
GET    /api/auth/me            - Get current user profile
GET    /api/auth/health        - Health check
```

### Chat & Learning
```
POST   /api/ask               - Ask study question
GET    /api/history           - Get query history
POST   /api/quiz/save         - Save quiz result
```

### Analytics (Phase 5)
```
GET    /api/analytics/progress        - Learning progress
GET    /api/analytics/topics          - Topic mastery levels
GET    /api/analytics/strengths-weaknesses
GET    /api/analytics/recommendations
```

---

## Authentication & Security

- **JWT Tokens** for stateless authentication
- **BCrypt** for password hashing
- **CORS** configured for frontend origin
- **Role-based access control** ready (expandable)
- **Secure endpoints** - Most routes require authentication

### Login Example

```javascript
// Frontend: src/services/apiClient.ts
const response = await apiClient.post('/api/auth/login', {
  email: 'user@example.com',
  password: 'password123'
});

// Response: { token, userId, email, displayName }
localStorage.setItem('token', token);
// Token automatically sent in Authorization header
```

---

## Database Schema (Phase 2+)

### Core Entities
- **users** - User accounts with email & password
- **user_profiles** - Learning style, stats, preferences
- **conversation_sessions** - Chat session metadata
- **query_history** - Individual questions & responses
- **quiz_results** - Quiz attempts & scores

### Phase 3+ Entities
- **documents** - Uploaded PDFs/images with extracted content
- **topics** - Learning topics with progress tracking
- **achievements** - Badges & milestones

---

## Configuration

### Environment Variables (application.properties)

```properties
# LLM Provider
groq.api.key=YOUR_GROQ_KEY
llm.primary-provider=groq

# JWT Security
jwt.secret=YOUR_SECRET_KEY
jwt.expiration=900000  # 15 minutes

# Database
spring.datasource.url=jdbc:h2:mem:testdb

# File Upload
spring.servlet.multipart.max-file-size=10MB
```

---

## Development Workflow

### Adding a New Feature

1. **Backend**:
   - Create entity in `entity/`
   - Create repository in `repository/`
   - Create service in `service/`
   - Create controller endpoints in `controller/`
   - Add DTOs in `dto/`

2. **Frontend**:
   - Create page/component in `pages/` or `components/`
   - Add API calls in `services/apiClient.ts`
   - Update Zustand store if needed
   - Add to routes in `App.tsx`

3. **Testing**:
   - Backend: JUnit 5 tests in `src/test/`
   - Frontend: Jest/React Testing Library tests

---

## Future Enhancements

### Phase 3: Multimodal Content
- [ ] PDF upload & processing with Spring AI
- [ ] Image recognition (OCR) with Tesseract
- [ ] Document summarization
- [ ] Automatic key point extraction

### Phase 4: Multi-Model Reasoning
- [ ] Support for OpenAI, Claude, Gemini APIs
- [ ] Provider fallback mechanism
- [ ] Model-specific optimizations (e.g., code generation)
- [ ] API key & cost tracking

### Phase 5: Analytics & Adaptivity
- [ ] Comprehensive learning dashboard
- [ ] Topic mastery calculations
- [ ] Strength/weakness detection
- [ ] Adaptive difficulty levels
- [ ] Learning path recommendations

### Phase 6: Advanced Features
- [ ] Story-based teaching mode
- [ ] Visual concept generation (DALL-E integration)
- [ ] Smart quiz generation
- [ ] Interview prep mode
- [ ] Resource recommendations

### Phase 7: Productivity Suite
- [ ] Study schedule generation
- [ ] Notification system (email & push)
- [ ] Progress milestones & achievements
- [ ] Weekly/daily reports
- [ ] Time management recommendations

---

## API Integration Examples

### Chat Example

```typescript
// Frontend
async handleAsk() {
  const question = "Explain quantum computing";
  
  const response = await apiClient.ask(question);
  // Response includes personalized explanation based on user's history
}
```

### Quiz Generation (Phase 5)

```typescript
async generateQuiz(topic: string) {
  const prompt = `Generate 5 MCQ questions on ${topic}
                  tailored to this user's level`;
  return await apiClient.ask(prompt);
}
```

---

## Deployment

### Docker (Backend)

```dockerfile
FROM maven:3.8.1-openjdk-17 as builder
WORKDIR /app
COPY . .
RUN mvn clean package

FROM openjdk:17-slim
COPY --from=builder /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

### Deployment Options
- **Local Dev**: Spring Boot embedded server + React dev server
- **Docker**: Containerized backend + frontend on Nginx
- **Cloud**: AWS ECS/Lambda + S3 + CloudFront, Azure App Service, GCP Cloud Run

---

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open pull request

---

## Roadmap & Timeline

| Phase | Feature | Timeline |
|-------|---------|----------|
| ✅ 1 | Modern UI/UX | Completed |
| ✅ 2 | Auth & Personalization | Completed |
| 🚀 3 | Multimodal Input | Week 3-4 |
| 🚀 4 | Multi-LLM Support | Week 5-6 |
| 🚀 5 | Analytics & Adaptivity | Week 7-8 |
| 🚀 6 | Advanced Features | Week 9-10 |
| 🚀 7 | Productivity Suite | Week 11-12 |

---

## License

MIT License - See LICENSE file for details

---

## Support & Contact

- **Issues**: GitHub Issues
- **Discussions**: GitHub Discussions
- **Email**: support@studybuddy.ai (placeholder)

---

## Acknowledgments

Built with ❤️ by AI-powered development, combining:
- Spring Boot ecosystem
- React 18 modern practices
- Tailwind CSS design system
- Leading AI models (Groq, OpenAI, Claude, Gemini)

---

**Let's revolutionize learning with AI! 🚀**

