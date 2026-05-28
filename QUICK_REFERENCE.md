# 🚀 Quick Reference - StudyBuddy AI Developer Guide

## Command Cheat Sheet

### Backend (Spring Boot)

```bash
# Start backend
mvn spring-boot:run

# Build only
mvn clean install

# Build without tests
mvn clean install -DskipTests

# Run specific main class
mvn exec:java -Dexec.mainClass="com.example.studybuddy.StudybuddyApplication"

# Generate API docs
mvn springdoc-openapi:generate-resources

# Check dependencies
mvn dependency:tree

# Update dependencies
mvn versions:use-latest-versions
```

### Frontend (React)

```bash
# Start dev server
npm start

# Build for production
npm run build

# Run tests
npm test

# Run with coverage
npm test -- --coverage

# Lint code
npm run lint

# Format code
npm run format

# Install new package
npm install package-name

# Remove package
npm uninstall package-name

# Build Docker image
docker build -t studybuddy-frontend .
```

### Database

```bash
# Access H2 Console
# URL: http://localhost:8080/h2-console
# User: sa, Password: (blank)

# Query database
SELECT * FROM users;
SELECT * FROM user_profiles;
SELECT * FROM conversation_sessions;
SELECT * FROM query_history;
```

---

## API Endpoints Quick Reference

### Authentication
| Method | Endpoint | Body | Response |
|--------|----------|------|----------|
| POST | `/api/auth/signup` | email, password, displayName, learningStyle | token, userId, email |
| POST | `/api/auth/login` | email, password | token, userId, email |
| GET | `/api/auth/me` | (requires JWT) | user profile |
| GET | `/api/auth/health` | - | "StudyBuddy API is running!" |

### Learning
| Method | Endpoint | Auth | Response |
|--------|----------|------|----------|
| POST | `/api/ask` | ✅ Required | AI response string |
| GET | `/api/history` | ✅ Required | Array of queries |
| POST | `/api/quiz/save` | ✅ Required | "Saved" |

### Future (Phases 3-7)
| Method | Endpoint | Phase |
|--------|----------|-------|
| POST | `/api/documents/upload` | Phase 3 |
| GET | `/api/analytics/progress` | Phase 5 |
| POST | `/api/goals` | Phase 5 |
| GET | `/api/recommendations` | Phase 5 |

---

## File Structure Quick Navigation

### Backend Key Files

```
src/main/java/com/example/studybuddy/
├── StudybuddyApplication.java          ← Main entry point
├── controller/
│   ├── AuthController.java             ← Auth endpoints
│   ├── StudyBuddyController.java        ← Chat endpoints
│   └── QuizController.java              ← Quiz endpoints
├── service/
│   ├── AuthService.java                ← Auth logic
│   ├── StudyBuddyService.java           ← Chat & LLM logic
│   └── QuizService.java                 ← Quiz logic
├── entity/
│   ├── User.java                        ← User table
│   ├── UserProfile.java                 ← User stats
│   └── ConversationSession.java         ← Chat session
├── security/
│   ├── JwtProvider.java                 ← Token generation
│   ├── JwtAuthenticationFilter.java      ← JWT validation
│   └── SecurityConfig.java              ← Security setup
└── config/
    └── CorsConfig.java                  ← CORS setup

src/main/resources/
├── application.properties               ← Config
└── static/                              ← Static assets (legacy)
```

### Frontend Key Files

```
studybuddy-frontend/src/
├── App.tsx                              ← Main component & router
├── index.tsx                            ← Entry point
├── pages/
│   ├── ChatPage.tsx                     ← Main learning interface
│   ├── AnalyticsDashboard.tsx           ← Progress tracking
│   └── Settings.tsx                     ← User preferences
├── components/
│   ├── Navigation.tsx                   ← Top navbar
│   └── ChatMessage.tsx                  ← Message display
├── services/
│   └── apiClient.ts                     ← HTTP client
├── hooks/
│   └── useTheme.ts                      ← Theme management
├── store/
│   └── appStore.ts                      ← Zustand state
└── index.css                            ← Global styles
```

---

## Common Tasks

### Add New API Endpoint

1. **Backend** (Java):
```java
// 1. Add method to service
// src/main/java/com/example/studybuddy/service/YourService.java
public String yourMethod(String param) {
    // Your logic here
    return result;
}

// 2. Add endpoint to controller
// src/main/java/com/example/studybuddy/controller/YourController.java
@PostMapping("/your-endpoint")
public ResponseEntity<String> yourEndpoint(@RequestBody YourRequest req) {
    String result = service.yourMethod(req.getParam());
    return ResponseEntity.ok(result);
}

// 3. Test with Postman or curl
curl -X POST http://localhost:8080/api/your-endpoint \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"param":"value"}'
```

2. **Frontend** (React/TypeScript):
```typescript
// 1. Add method to API client
// studybuddy-frontend/src/services/apiClient.ts
async yourMethod(param: string) {
  return this.client.post('/your-endpoint', { param });
}

// 2. Use in component
import { apiClient } from '../services/apiClient';

function YourComponent() {
  const handleClick = async () => {
    const result = await apiClient.yourMethod('value');
    console.log(result);
  };
  return <button onClick={handleClick}>Click</button>;
}
```

### Add New React Component

```typescript
// 1. Create file: src/components/MyComponent.tsx
import React from 'react';
import { motion } from 'framer-motion';

interface MyComponentProps {
  title: string;
  onClick?: () => void;
}

export const MyComponent: React.FC<MyComponentProps> = ({ title, onClick }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onClick={onClick}
      className="p-4 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
    >
      {title}
    </motion.div>
  );
};

export default MyComponent;

// 2. Use in another component
import MyComponent from '../components/MyComponent';

function ParentComponent() {
  return <MyComponent title="Hello" onClick={() => console.log('Clicked')} />;
}
```

### Debug Database

```bash
# 1. Get H2 Console URL
http://localhost:8080/h2-console

# 2. Login with defaults
# JDBC URL: jdbc:h2:mem:testdb
# User: sa
# Password: (leave empty)

# 3. Query examples
SELECT * FROM users;
SELECT COUNT(*) as total_questions FROM query_history;
SELECT * FROM user_profiles WHERE user_id = 1;

# 4. View schema
SHOW TABLES;
DESCRIBE users;
```

---

## Troubleshooting Quick Fixes

| Problem | Solution |
|---------|----------|
| "Port 8080 in use" | `kill $(lsof -t -i:8080)` or use different port |
| "Cannot find symbol" | `mvn clean compile` or check imports |
| "403 Forbidden" | Check JWT token is valid and not expired |
| "CORS error" | Verify frontend origin in CorsConfig.java |
| "npm install failed" | `rm -rf node_modules package-lock.json && npm install` |
| "Tailwind not working" | Rebuild with `npm run build` |
| "H2 Console won't connect" | Restart backend, check credentials |

---

## Testing

### Test Login Flow (Postman/cURL)

```bash
# 1. Signup
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@test.com",
    "password": "test123",
    "displayName": "Test User",
    "learningStyle": "visual"
  }'

# Response: { "token": "eyJ0eXA...", "userId": 1, ... }

# 2. Copy token from response

# 3. Get user profile
curl -X GET http://localhost:8080/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# 4. Ask question
curl -X POST http://localhost:8080/api/ask \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: text/plain" \
  -d "What is AI?"
```

### Test Frontend Locally

```bash
# 1. Navigate to frontend
cd studybuddy-frontend

# 2. Install & start
npm install
npm start

# 3. Open http://localhost:3000

# 4. Try signup/login -> should work if backend is running
```

---

## Git Workflow

```bash
# See status
git status

# Create feature branch
git checkout -b feature/your-feature-name

# Add changes
git add .

# Commit
git commit -m "feat: add new feature"

# Push
git push origin feature/your-feature-name

# Create pull request on GitHub
# After review, merge to main
```

---

## Performance Tips

### Frontend
- Use React DevTools to check re-renders
- Profile with Lighthouse
- Enable service workers for caching
- Use `React.memo()` for expensive components

```typescript
// Prevent unnecessary re-renders
export const ChatMessage = React.memo(({ content, type }) => (
  <div>{content}</div>
));
```

### Backend
- Monitor query performance
- Enable JPA query logging
```properties
spring.jpa.properties.hibernate.generate_statistics=true
logging.level.org.hibernate.stat=DEBUG
```

---

## Deployment Checklist

- [ ] Updated API keys in production
- [ ] Database migrated to PostgreSQL
- [ ] Frontend built with `npm run build`
- [ ] Backend JAR created
- [ ] Docker image built
- [ ] Environment variables set
- [ ] HTTPS/SSL configured
- [ ] Rate limiting enabled
- [ ] Database backups configured
- [ ] Monitoring/logging setup

---

## Quick Links

- **Groq Playground**: https://console.groq.com/playground
- **Spring Boot Docs**: https://spring.io/projects/spring-boot
- **React Docs**: https://react.dev
- **Tailwind Docs**: https://tailwindcss.com
- **Axios Docs**: https://axios-http.com
- **Framer Motion**: https://www.framer.com/motion/

---

## Emergency Contacts

- **Issue**: Can't start backend
  - Check Java version: `java -version`
  - Check port: `lsof -i :8080`
  - Clear cache: `mvn clean`

- **Issue**: Frontend not loading
  - Check Node: `node --version`
  - Clear cache: `rm -rf node_modules`
  - Rebuild: `npm install && npm start`

- **Issue**: Database errors
  - Check H2 Console connection
  - Verify application.properties
  - Restart server to reset H2

---

**Bookmark this page! Ctrl+F your way to productivity! 🚀**

