# 🚀 StudyBuddy AI - Complete Setup Guide

## Quick Start (5 minutes)

### Step 1: Prepare Backend API Key

1. **Get Groq API Key** (free tier):
   - Visit: https://console.groq.com/keys
   - Create new API key
   - Copy the key

2. **Update Configuration**:
   ```bash
   # Edit: src/main/resources/application.properties
   groq.api.key=YOUR_GROQ_API_KEY_HERE
   ```

### Step 2: Start Backend

```bash
# Terminal 1 - Navigate to project root
cd studybuddy

# Build and run
mvn clean install
mvn spring-boot:run

# Expected output:
# ...
# Tomcat started on port(s): 8080 (http)
# StudybuddyApplication started in X seconds
```

### Step 3: Start Frontend

```bash
# Terminal 2 - Navigate to frontend
cd studybuddy/studybuddy-frontend

# Install dependencies (first time only)
npm install

# Start development server
npm start

# Expected output:
# Compiled successfully!
# Local: http://localhost:3000
```

### Step 4: Access Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080/api
- **Swagger Docs**: http://localhost:8080/swagger-ui.html
- **H2 Console**: http://localhost:8080/h2-console (admin/admin)

---

## Full Installation Guide

### Prerequisites

#### Java & Maven
```bash
# Check Java version (need 17+)
java -version

# Check Maven version (need 3.8+)
mvn -version

# Windows: Install from https://www.oracle.com/java/technologies/downloads/
# Mac: brew install openjdk@17
# Linux: sudo apt-get install openjdk-17-jdk
```

#### Node.js & npm
```bash
# Check Node version (need 18+)
node -version

# Check npm version (need 9+)
npm -version

# Windows: https://nodejs.org/
# Mac: brew install node
# Linux: sudo apt-get install nodejs npm
```

### Backend Setup

#### 1. Clone/Download Repository
```bash
cd ~/Desktop  # or your preferred location
# Clone or download the project
```

#### 2. Configure API Keys

**Option A: Groq API (Free)**
```bash
# 1. Get key from https://console.groq.com/keys
# 2. Edit: src/main/resources/application.properties

groq.api.key=gsk_YOUR_ACTUAL_KEY_HERE
```

**Option B: Configure Multiple LLM Providers (Phase 4)**
```properties
# src/main/resources/application.properties
llm.primary-provider=groq
llm.fallback-providers=openai,claude

# Groq
groq.api.key=YOUR_GROQ_KEY

# OpenAI (optional)
openai.api.key=YOUR_OPENAI_KEY

# Claude (optional)
anthropic.api.key=YOUR_CLAUDE_KEY
```

#### 3. Build Backend
```bash
cd studybuddy
mvn clean install

# This will:
# - Download all dependencies
# - Compile Java sourcecode
# - Run tests
# - Package application
```

#### 4. Run Backend
```bash
mvn spring-boot:run

# Or run pre-built JAR directly:
java -jar target/studybuddy-0.0.1-SNAPSHOT.jar
```

**Expected Output:**
```
Started StudybuddyApplication in X seconds (JVM running for X seconds)
Tomcat started on port(s): 8080 (http)
```

#### 5. Verify Backend
```bash
# Health check
curl http://localhost:8080/api/auth/health

# Expected response:
# "StudyBuddy API is running!"
```

---

### Frontend Setup

#### 1. Navigate to Frontend Directory
```bash
cd studybuddy/studybuddy-frontend
```

#### 2. Install Dependencies
```bash
npm install

# This installs:
# - React 18, React Router, React DOM
# - TypeScript
# - Tailwind CSS
# - Framer Motion, Zustand, Axios, Recharts
# - And all other dependencies from package.json
```

#### 3. Start Development Server
```bash
npm start

# This will:
# - Start Webpack dev server on port 3000
# - Auto-reload on file changes
# - Open browser at http://localhost:3000
```

**Expected Output:**
```
Webpack compiled with X warnings...
Local: http://localhost:3000
On Your Network: http://192.168.X.X:3000
```

#### 4. First-Time Experience
- **Welcome Screen** with quick actions:
  - Ask questions
  - Take quizzes
  - Summarize content
  - Prep for interviews

---

## Using the Application

### 1. Chat Page (Home)
```
1. Type your question (e.g., "Explain machine learning")
2. Press Enter or click "Send"
3. AI responds with personalized answer
4. Your questions are saved in history
```

### 2. Analytics Dashboard
```
1. Navigate to "Analytics" tab
2. View your learning progress:
   - Questions asked (total count)
   - Average quiz score
   - Weak topics to focus on
   - Skill assessment radar
```

### 3. Settings Page
```
1. Navigate to "Settings"
2. Configure:
   - Display name & email
   - Learning style (visual/auditory/kinesthetic/reading)
   - Notifications preference
   - Profile visibility
```

---

## Development & Customization

### Backend - Adding New Feature

```java
// 1. Create Entity (src/main/java/.../entity/MyEntity.java)
@Entity
@Data
public class MyEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    // ... fields
}

// 2. Create Repository
@Repository
public interface MyEntityRepository extends JpaRepository<MyEntity, Long> {}

// 3. Create Service
@Service
public class MyService {
    private final MyEntityRepository repo;
    // ... business logic
}

// 4. Create Controller
@RestController
@RequestMapping("/api/my-feature")
public class MyController {
    @PostMapping("/endpoint")
    public ResponseEntity<?> endpoint() {
        // logic
    }
}
```

### Frontend - Adding New Component

```typescript
// 1. Create Component (src/components/MyComponent.tsx)
export const MyComponent: React.FC<Props> = ({ prop1 }) => {
  return <div>Component JSX</div>;
};

// 2. Use in Page
import MyComponent from '../components/MyComponent';

export default function MyPage() {
  return <MyComponent prop1="value" />;
}

// 3. Add Route (src/App.tsx)
<Route path="/my-page" element={<MyPage />} />
```

### Database - View/Modify Data (H2 Console)

```
1. Navigate to: http://localhost:8080/h2-console
2. JDBC URL: jdbc:h2:mem:testdb
3. Username: sa
4. Password: (leave blank)
5. Connect
6. View/edit tables and data
```

---

## Common Issues & Solutions

### Issue: "Port 8080 already in use"
```bash
# Find process using port 8080
lsof -i :8080  # Mac/Linux
netstat -ano | findstr :8080  # Windows

# Kill process or use different port
export SERVER_PORT=8081
mvn spring-boot:run -Dspring-boot.run.arguments="--server.port=8081"
```

### Issue: "No changes detected"
```bash
# Clear cache and rebuild
mvn clean
rm -rf studybuddy-frontend/node_modules
npm install
```

### Issue: "CORS Error"
```
Check that:
1. Backend is running on http://localhost:8080
2. Frontend is running on http://localhost:3000
3. Both are in CorsConfig allowedOrigins
4. Browser console shows specific error
```

### Issue: "JWT Token Expired"
```
This is normal for development. Simply:
1. Go back to login/signup
2. Get new token
3. Continue using app

(Change jwt.expiration in application.properties for longer tokens)
```

### Issue: "API calls getting 401 Unauthorized"
```
Solution:
1. Ensure you've logged in and have a token
2. Token should be in localStorage
3. Check browser DevTools > Application > Local Storage
4. If missing, login again
```

---

## Production Deployment

### Docker Deployment

```dockerfile
# Create Dockerfile in project root
FROM maven:3.8.1-openjdk-17 as builder
WORKDIR /app
COPY . .
RUN mvn clean package -DskipTests

FROM openjdk:17-slim
COPY --from=builder /app/target/*.jar /app/app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
```

```bash
# Build image
docker build -t studybuddy-api .

# Run container
docker run -p 8080:8080 \
  -e groq.api.key=YOUR_KEY \
  studybuddy-api
```

### Cloud Deployment Options

#### AWS (EC2 + ECS)
```bash
# Push to ECR
aws ecr get-login-password | docker login --username AWS --password-stdin 123456789.dkr.ecr.us-east-1.amazonaws.com
docker tag studybuddy-api:latest 123456789.dkr.ecr.us-east-1.amazonaws.com/studybuddy-api:latest
docker push 123456789.dkr.ecr.us-east-1.amazonaws.com/studybuddy-api:latest

# Deploy with ECS or Elastic Beanstalk
```

#### Heroku
```bash
heroku login
git clone <repo>
cd studybuddy
heroku create studybuddy-app
heroku config:set groq.api.key=YOUR_KEY
git push heroku main
```

#### Google Cloud Run
```bash
gcloud builds submit --tag gcr.io/PROJECT_ID/studybuddy-api
gcloud run deploy studybuddy-api --image gcr.io/PROJECT_ID/studybuddy-api
```

---

## Environment Configuration

### Development (application.properties)
```properties
spring.jpa.hibernate.ddl-auto=create-drop
spring.h2.console.enabled=true
logging.level.root=INFO
```

### Production (application-prod.properties)
```properties
spring.datasource.url=jdbc:postgresql://prod-db:5432/studybuddy
spring.datasource.username=${DB_USER}
spring.datasource.password=${DB_PASS}
spring.jpa.hibernate.ddl-auto=validate
logging.level.root=WARN
```

Switch profile:
```bash
mvn spring-boot:run -Dspring-boot.run.arguments="--spring.profiles.active=prod"
```

---

## Testing

### Backend Tests
```bash
# Run all tests
mvn test

# Run specific test
mvn test -Dtest=AuthServiceTest

# Run with coverage
mvn test jacoco:report
```

### Frontend Tests
```bash
# Run Jest tests
npm test

# Run Cypress E2E tests
npm run cypress:open
```

---

## API Documentation

### Swagger/OpenAPI
Once backend is running:
1. Navigate to: http://localhost:8080/swagger-ui.html
2. View all endpoints with:
   - Method (GET, POST, etc.)
   - Request/response models
   - Try out endpoint feature

### Manual cURL Examples

```bash
# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}'

# Ask question
curl -X POST http://localhost:8080/api/ask \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: text/plain" \
  -d "Explain quantum computing"

# Get history
curl http://localhost:8080/api/history \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Next Steps

1. **Explore Phase 2**: Check out authentication & user profiles
2. **Customize**: Add your own topics, quizzes, content
3. **Deploy**: Follow production deployment steps
4. **Contribute**: Submit PRs with new features
5. **Scale**: Migrate to PostgreSQL for production

---

## Support

### Troubleshooting Checklist
- [ ] Java 17+ installed
- [ ] Node 18+ installed
- [ ] Maven 3.8+ installed
- [ ] Groq API key configured
- [ ] Backend running on 8080
- [ ] Frontend running on 3000
- [ ] Ports not in use
- [ ] No firewall blocking

### Debugging Tips
```bash
# Backend logs - very verbose
mvn spring-boot:run -X

# Frontend logs - check browser console
F12 -> Console tab

# Check network requests
F12 -> Network tab -> Filter "api"

# Database state
Go to H2 Console and check tables
```

---

## Performance Tips

### Backend
- Use H2 for dev, PostgreSQL for production
- Enable query logging: `logging.level.org.hibernate.SQL=DEBUG`
- Use JPA lazy loading wisely
- Cache frequently accessed data

### Frontend
- Use React DevTools to check component re-renders
- Lazy load components with React.lazy()
- Implement code splitting with React Router
- Use production build: `npm run build`

---

**You're all set! Happy learning! 🚀**

