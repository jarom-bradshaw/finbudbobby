# Spring Boot Backend - Claude API Integration (JDBC + Security)

## Overview
Spring Boot backend using JDBC (not JPA) with comprehensive input sanitization and Claude API integration for secure AI chat functionality.

## Project Structure

```
src/main/java/com/funbank/
├── FunBankApplication.java
├── config/
│   ├── ClaudeConfig.java
│   ├── SecurityConfig.java
│   ├── CorsConfig.java
│   └── DatabaseConfig.java
├── controller/
│   ├── ChatController.java
│   ├── AuthController.java
│   └── FinancialDataController.java
├── service/
│   ├── ClaudeService.java
│   ├── ChatService.java
│   ├── FinancialContextService.java
│   ├── UserService.java
│   └── InputSanitizationService.java
├── dao/
│   ├── ChatDao.java
│   ├── ConversationDao.java
│   ├── UserDao.java
│   └── FinancialDataDao.java
├── model/
│   ├── ChatMessage.java
│   ├── Conversation.java
│   ├── ClaudeRequest.java
│   ├── ClaudeResponse.java
│   ├── FinancialContext.java
│   └── User.java
├── dto/
│   ├── ChatRequest.java
│   ├── ChatResponse.java
│   ├── ConversationDto.java
│   └── FinancialInsightsDto.java
├── security/
│   ├── InputSanitizationService.java
│   ├── SqlInjectionDetector.java
│   ├── XssDetector.java
│   └── SecurityValidator.java
├── exception/
│   ├── ClaudeApiException.java
│   ├── ChatException.java
│   ├── SecurityException.java
│   └── GlobalExceptionHandler.java
└── util/
    ├── ClaudePromptBuilder.java
    ├── FinancialContextBuilder.java
    └── SecurityUtil.java
```

## Core Components

### 1. Configuration Layer

#### **DatabaseConfig.java**
```java
@Configuration
public class DatabaseConfig {
    
    @Bean
    public DataSource dataSource() {
        return new EmbeddedDatabaseBuilder()
            .setType(EmbeddedDatabaseType.H2)
            .addScript("schema.sql")
            .addScript("data.sql")
            .build();
    }
    
    @Bean
    public JdbcTemplate jdbcTemplate(DataSource dataSource) {
        return new JdbcTemplate(dataSource);
    }
}
```

#### **ClaudeConfig.java**
```java
@Configuration
@ConfigurationProperties(prefix = "claude")
@Data
public class ClaudeConfig {
    private String apiKey;
    private String apiUrl = "https://api.anthropic.com/v1/messages";
    private String model = "claude-3-5-sonnet-20241022";
    private int maxTokens = 1000;
    private int maxHistoryLength = 20;
}
```

### 2. Security Layer

#### **InputSanitizationService.java**
```java
@Service
@Slf4j
public class InputSanitizationService {
    
    private final SqlInjectionDetector sqlDetector;
    private final XssDetector xssDetector;
    
    @Autowired
    public InputSanitizationService(SqlInjectionDetector sqlDetector, XssDetector xssDetector) {
        this.sqlDetector = sqlDetector;
        this.xssDetector = xssDetector;
    }
    
    public String sanitizeInput(String input) {
        if (input == null) {
            return null;
        }
        
        // Check for SQL injection
        if (sqlDetector.containsSqlInjection(input)) {
            log.warn("SQL injection attempt detected: {}", input);
            throw new SecurityException("Invalid input detected");
        }
        
        // Check for XSS
        if (xssDetector.containsXss(input)) {
            log.warn("XSS attempt detected: {}", input);
            throw new SecurityException("Invalid input detected");
        }
        
        // Basic sanitization
        return input.trim()
            .replaceAll("<script[^>]*>.*?</script>", "")
            .replaceAll("<[^>]*>", "")
            .replaceAll("javascript:", "")
            .replaceAll("on\\w+\\s*=", "");
    }
    
    public void validateChatMessage(String message) {
        if (message == null || message.trim().isEmpty()) {
            throw new SecurityException("Message cannot be empty");
        }
        
        if (message.length() > 1000) {
            throw new SecurityException("Message too long");
        }
        
        String sanitized = sanitizeInput(message);
        if (!sanitized.equals(message)) {
            throw new SecurityException("Message contains invalid characters");
        }
    }
    
    public void validateConversationName(String name) {
        if (name == null || name.trim().isEmpty()) {
            throw new SecurityException("Conversation name cannot be empty");
        }
        
        if (name.length() > 100) {
            throw new SecurityException("Conversation name too long");
        }
        
        // Only allow alphanumeric, spaces, and basic punctuation
        if (!name.matches("^[a-zA-Z0-9\\s\\-_.,!?]+$")) {
            throw new SecurityException("Invalid characters in conversation name");
        }
    }
}
```

#### **SqlInjectionDetector.java**
```java
@Component
@Slf4j
public class SqlInjectionDetector {
    
    private static final List<Pattern> SQL_PATTERNS = Arrays.asList(
        Pattern.compile("(?i)(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|OR|AND)\\s+.*", Pattern.CASE_INSENSITIVE),
        Pattern.compile("(?i)(\\bOR\\b|\\bAND\\b)\\s+\\d+\\s*=\\s*\\d+", Pattern.CASE_INSENSITIVE),
        Pattern.compile("(?i)(\\bOR\\b|\\bAND\\b)\\s+['\"].*['\"]\\s*=\\s*['\"].*['\"]", Pattern.CASE_INSENSITIVE),
        Pattern.compile("(?i)(UNION\\s+SELECT|SELECT\\s+UNION)", Pattern.CASE_INSENSITIVE),
        Pattern.compile("(?i)(DROP\\s+TABLE|CREATE\\s+TABLE|ALTER\\s+TABLE)", Pattern.CASE_INSENSITIVE),
        Pattern.compile("(?i)(EXEC\\s*\\(|EXECUTE\\s*\\(|sp_\\w+)", Pattern.CASE_INSENSITIVE),
        Pattern.compile("(?i)(\\bOR\\b|\\bAND\\b)\\s+\\d+\\s*--", Pattern.CASE_INSENSITIVE),
        Pattern.compile("(?i)(\\bOR\\b|\\bAND\\b)\\s+\\d+\\s*#", Pattern.CASE_INSENSITIVE),
        Pattern.compile("(?i)(\\bOR\\b|\\bAND\\b)\\s+\\d+\\s*;", Pattern.CASE_INSENSITIVE)
    );
    
    public boolean containsSqlInjection(String input) {
        if (input == null) {
            return false;
        }
        
        String normalizedInput = input.toUpperCase().trim();
        
        for (Pattern pattern : SQL_PATTERNS) {
            if (pattern.matcher(normalizedInput).find()) {
                log.warn("SQL injection pattern detected: {}", pattern.pattern());
                return true;
            }
        }
        
        return false;
    }
}
```

#### **XssDetector.java**
```java
@Component
@Slf4j
public class XssDetector {
    
    private static final List<Pattern> XSS_PATTERNS = Arrays.asList(
        Pattern.compile("<script[^>]*>.*?</script>", Pattern.CASE_INSENSITIVE | Pattern.DOTALL),
        Pattern.compile("javascript:", Pattern.CASE_INSENSITIVE),
        Pattern.compile("on\\w+\\s*=", Pattern.CASE_INSENSITIVE),
        Pattern.compile("<iframe[^>]*>", Pattern.CASE_INSENSITIVE),
        Pattern.compile("<object[^>]*>", Pattern.CASE_INSENSITIVE),
        Pattern.compile("<embed[^>]*>", Pattern.CASE_INSENSITIVE),
        Pattern.compile("<form[^>]*>", Pattern.CASE_INSENSITIVE),
        Pattern.compile("<input[^>]*>", Pattern.CASE_INSENSITIVE),
        Pattern.compile("vbscript:", Pattern.CASE_INSENSITIVE),
        Pattern.compile("expression\\s*\\(", Pattern.CASE_INSENSITIVE)
    );
    
    public boolean containsXss(String input) {
        if (input == null) {
            return false;
        }
        
        for (Pattern pattern : XSS_PATTERNS) {
            if (pattern.matcher(input).find()) {
                log.warn("XSS pattern detected: {}", pattern.pattern());
                return true;
            }
        }
        
        return false;
    }
}
```

### 3. DAO Layer (JDBC)

#### **ChatDao.java**
```java
@Repository
@Slf4j
public class ChatDao {
    
    @Autowired
    private JdbcTemplate jdbcTemplate;
    
    @Autowired
    private InputSanitizationService sanitizationService;
    
    public void saveMessage(ChatMessage message) {
        // Sanitize input before database operation
        String sanitizedContent = sanitizationService.sanitizeInput(message.getContent());
        
        String sql = "INSERT INTO chat_messages (conversation_id, role, content, message_type, timestamp) VALUES (?, ?, ?, ?, ?)";
        
        try {
            jdbcTemplate.update(sql,
                message.getConversationId(),
                message.getRole().toString(),
                sanitizedContent,
                message.getMessageType(),
                message.getTimestamp()
            );
        } catch (DataAccessException e) {
            log.error("Error saving chat message", e);
            throw new ChatException("Failed to save message", e);
        }
    }
    
    public List<ChatMessage> findByConversationId(Long conversationId) {
        String sql = "SELECT id, conversation_id, role, content, message_type, timestamp FROM chat_messages WHERE conversation_id = ? ORDER BY timestamp ASC";
        
        try {
            return jdbcTemplate.query(sql, new Object[]{conversationId}, new ChatMessageRowMapper());
        } catch (DataAccessException e) {
            log.error("Error fetching conversation messages", e);
            throw new ChatException("Failed to fetch messages", e);
        }
    }
    
    public long countByConversationId(Long conversationId) {
        String sql = "SELECT COUNT(*) FROM chat_messages WHERE conversation_id = ?";
        
        try {
            return jdbcTemplate.queryForObject(sql, Long.class, conversationId);
        } catch (DataAccessException e) {
            log.error("Error counting conversation messages", e);
            return 0;
        }
    }
    
    private static class ChatMessageRowMapper implements RowMapper<ChatMessage> {
        @Override
        public ChatMessage mapRow(ResultSet rs, int rowNum) throws SQLException {
            ChatMessage message = new ChatMessage();
            message.setId(rs.getLong("id"));
            message.setConversationId(rs.getLong("conversation_id"));
            message.setRole(MessageRole.valueOf(rs.getString("role")));
            message.setContent(rs.getString("content"));
            message.setMessageType(rs.getString("message_type"));
            message.setTimestamp(rs.getTimestamp("timestamp").toLocalDateTime());
            return message;
        }
    }
}
```

#### **ConversationDao.java**
```java
@Repository
@Slf4j
public class ConversationDao {
    
    @Autowired
    private JdbcTemplate jdbcTemplate;
    
    @Autowired
    private InputSanitizationService sanitizationService;
    
    public Conversation save(Conversation conversation) {
        // Sanitize conversation name
        String sanitizedName = sanitizationService.sanitizeInput(conversation.getName());
        
        if (conversation.getId() == null) {
            // Insert new conversation
            String sql = "INSERT INTO conversations (user_id, name, created_at, last_updated) VALUES (?, ?, ?, ?)";
            
            try {
                KeyHolder keyHolder = new GeneratedKeyHolder();
                jdbcTemplate.update(connection -> {
                    PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
                    ps.setLong(1, conversation.getUserId());
                    ps.setString(2, sanitizedName);
                    ps.setTimestamp(3, Timestamp.valueOf(conversation.getCreatedAt()));
                    ps.setTimestamp(4, Timestamp.valueOf(conversation.getLastUpdated()));
                    return ps;
                }, keyHolder);
                
                conversation.setId(keyHolder.getKey().longValue());
                return conversation;
                
            } catch (DataAccessException e) {
                log.error("Error creating conversation", e);
                throw new ChatException("Failed to create conversation", e);
            }
        } else {
            // Update existing conversation
            String sql = "UPDATE conversations SET name = ?, last_updated = ? WHERE id = ? AND user_id = ?";
            
            try {
                int updated = jdbcTemplate.update(sql,
                    sanitizedName,
                    Timestamp.valueOf(conversation.getLastUpdated()),
                    conversation.getId(),
                    conversation.getUserId()
                );
                
                if (updated == 0) {
                    throw new ChatException("Conversation not found or access denied");
                }
                
                return conversation;
                
            } catch (DataAccessException e) {
                log.error("Error updating conversation", e);
                throw new ChatException("Failed to update conversation", e);
            }
        }
    }
    
    public List<Conversation> findByUserId(Long userId) {
        String sql = "SELECT id, user_id, name, created_at, last_updated FROM conversations WHERE user_id = ? ORDER BY last_updated DESC";
        
        try {
            return jdbcTemplate.query(sql, new Object[]{userId}, new ConversationRowMapper());
        } catch (DataAccessException e) {
            log.error("Error fetching user conversations", e);
            throw new ChatException("Failed to fetch conversations", e);
        }
    }
    
    public Optional<Conversation> findByIdAndUserId(Long id, Long userId) {
        String sql = "SELECT id, user_id, name, created_at, last_updated FROM conversations WHERE id = ? AND user_id = ?";
        
        try {
            List<Conversation> results = jdbcTemplate.query(sql, new Object[]{id, userId}, new ConversationRowMapper());
            return results.isEmpty() ? Optional.empty() : Optional.of(results.get(0));
        } catch (DataAccessException e) {
            log.error("Error fetching conversation", e);
            throw new ChatException("Failed to fetch conversation", e);
        }
    }
    
    public void deleteByIdAndUserId(Long id, Long userId) {
        String sql = "DELETE FROM conversations WHERE id = ? AND user_id = ?";
        
        try {
            int deleted = jdbcTemplate.update(sql, id, userId);
            if (deleted == 0) {
                throw new ChatException("Conversation not found or access denied");
            }
        } catch (DataAccessException e) {
            log.error("Error deleting conversation", e);
            throw new ChatException("Failed to delete conversation", e);
        }
    }
    
    private static class ConversationRowMapper implements RowMapper<Conversation> {
        @Override
        public Conversation mapRow(ResultSet rs, int rowNum) throws SQLException {
            Conversation conversation = new Conversation();
            conversation.setId(rs.getLong("id"));
            conversation.setUserId(rs.getLong("user_id"));
            conversation.setName(rs.getString("name"));
            conversation.setCreatedAt(rs.getTimestamp("created_at").toLocalDateTime());
            conversation.setLastUpdated(rs.getTimestamp("last_updated").toLocalDateTime());
            return conversation;
        }
    }
}
```

### 4. Service Layer

#### **ChatService.java**
```java
@Service
@Transactional
@Slf4j
public class ChatService {
    
    @Autowired
    private ClaudeService claudeService;
    
    @Autowired
    private ConversationDao conversationDao;
    
    @Autowired
    private ChatDao chatDao;
    
    @Autowired
    private InputSanitizationService sanitizationService;
    
    public ChatResponse processMessage(ChatRequest request, Long userId) {
        try {
            // Validate and sanitize input
            sanitizationService.validateChatMessage(request.getMessage());
            
            // Get or create conversation
            Conversation conversation = getOrCreateConversation(request.getConversationId(), userId);
            
            // Save user message
            ChatMessage userMessage = new ChatMessage();
            userMessage.setConversationId(conversation.getId());
            userMessage.setRole(MessageRole.USER);
            userMessage.setContent(request.getMessage());
            userMessage.setMessageType("user");
            userMessage.setTimestamp(LocalDateTime.now());
            
            chatDao.saveMessage(userMessage);
            
            // Get conversation history
            List<ChatMessage> history = chatDao.findByConversationId(conversation.getId());
            
            // Get AI response from Claude
            ClaudeResponse claudeResponse = claudeService.sendMessage(
                request.getMessage(), 
                history, 
                userId
            );
            
            // Extract AI response
            String aiResponse = extractAiResponse(claudeResponse);
            
            // Save AI message
            ChatMessage aiMessage = new ChatMessage();
            aiMessage.setConversationId(conversation.getId());
            aiMessage.setRole(MessageRole.ASSISTANT);
            aiMessage.setContent(aiResponse);
            aiMessage.setMessageType("cfp");
            aiMessage.setTimestamp(LocalDateTime.now());
            
            chatDao.saveMessage(aiMessage);
            
            // Update conversation
            conversation.setLastUpdated(LocalDateTime.now());
            conversationDao.save(conversation);
            
            return ChatResponse.builder()
                .status("SUCCESS")
                .message(aiResponse)
                .conversationId(conversation.getId())
                .timestamp(LocalDateTime.now())
                .build();
                
        } catch (SecurityException e) {
            log.warn("Security violation in chat: {}", e.getMessage());
            throw e;
        } catch (ClaudeApiException e) {
            log.error("Claude API error", e);
            return ChatResponse.builder()
                .status("FALLBACK")
                .message(buildFallbackResponse(request.getMessage()))
                .timestamp(LocalDateTime.now())
                .build();
        } catch (Exception e) {
            log.error("Chat processing error", e);
            throw new ChatException("Failed to process chat message", e);
        }
    }
    
    private Conversation getOrCreateConversation(Long conversationId, Long userId) {
        if (conversationId != null) {
            return conversationDao.findByIdAndUserId(conversationId, userId)
                .orElseThrow(() -> new ChatException("Conversation not found"));
        } else {
            Conversation newConversation = new Conversation();
            newConversation.setUserId(userId);
            newConversation.setName("Financial Chat " + System.currentTimeMillis());
            newConversation.setCreatedAt(LocalDateTime.now());
            newConversation.setLastUpdated(LocalDateTime.now());
            return conversationDao.save(newConversation);
        }
    }
    
    private String extractAiResponse(ClaudeResponse response) {
        if (response.getContent() != null && !response.getContent().isEmpty()) {
            return response.getContent().get(0).getText();
        }
        throw new ClaudeApiException("Invalid response format from Claude API");
    }
    
    private String buildFallbackResponse(String userMessage) {
        return "I apologize, but I'm having trouble connecting to my advanced financial planning system right now. " +
               "However, I can still provide you with helpful financial guidance. " +
               "What specific financial topic would you like to discuss?";
    }
}
```

### 5. Database Schema

#### **schema.sql**
```sql
-- Users table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Conversations table
CREATE TABLE IF NOT EXISTS conversations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Chat messages table
CREATE TABLE IF NOT EXISTS chat_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    conversation_id BIGINT NOT NULL,
    role VARCHAR(20) NOT NULL, -- USER, ASSISTANT, SYSTEM
    content TEXT NOT NULL,
    message_type VARCHAR(20), -- welcome, cfp, fallback, user
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
);

-- Financial data tables (for context)
CREATE TABLE IF NOT EXISTS accounts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    account_type VARCHAR(50) NOT NULL,
    balance DECIMAL(15,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    account_id BIGINT NOT NULL,
    description VARCHAR(255) NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    transaction_type VARCHAR(50) NOT NULL,
    category VARCHAR(100),
    transaction_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_chat_messages_conversation_id ON chat_messages(conversation_id);
CREATE INDEX idx_chat_messages_timestamp ON chat_messages(timestamp);
CREATE INDEX idx_accounts_user_id ON accounts(user_id);
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_date ON transactions(transaction_date);
```

### 6. Application Properties

#### **application.yml**
```yaml
spring:
  datasource:
    url: jdbc:h2:mem:funbankdb
    driver-class-name: org.h2.Driver
    username: sa
    password: password
  h2:
    console:
      enabled: true
      path: /h2-console
  sql:
    init:
      mode: always
      schema-locations: classpath:schema.sql
      data-locations: classpath:data.sql

claude:
  api-key: ${CLAUDE_API_KEY:your-claude-api-key}
  api-url: https://api.anthropic.com/v1/messages
  model: claude-3-5-sonnet-20241022
  max-tokens: 1000
  max-history-length: 20

security:
  input-validation:
    enabled: true
    max-message-length: 1000
    max-conversation-name-length: 100
    allowed-characters: "^[a-zA-Z0-9\\s\\-_.,!?]+$"

logging:
  level:
    com.funbank: DEBUG
    com.funbank.security: DEBUG
    org.springframework.web: DEBUG
```

### 7. Dependencies (pom.xml)

```xml
<dependencies>
    <!-- Spring Boot Starter -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    
    <!-- Spring JDBC -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-jdbc</artifactId>
    </dependency>
    
    <!-- Spring Security -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-security</artifactId>
    </dependency>
    
    <!-- JWT -->
    <dependency>
        <groupId>io.jsonwebtoken</groupId>
        <artifactId>jjwt-api</artifactId>
        <version>0.11.5</version>
    </dependency>
    
    <!-- H2 Database -->
    <dependency>
        <groupId>com.h2database</groupId>
        <artifactId>h2</artifactId>
        <scope>runtime</scope>
    </dependency>
    
    <!-- Lombok -->
    <dependency>
        <groupId>org.projectlombok</groupId>
        <artifactId>lombok</artifactId>
        <optional>true</optional>
    </dependency>
    
    <!-- Validation -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
    
    <!-- Test Dependencies -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-test</artifactId>
        <scope>test</scope>
    </dependency>
    
    <dependency>
        <groupId>org.springframework.security</groupId>
        <artifactId>spring-security-test</artifactId>
        <scope>test</scope>
    </dependency>
</dependencies>
```

## Security Features

### 1. Input Sanitization
- **SQL Injection Detection**: Regex patterns for common SQL injection attempts
- **XSS Prevention**: Script tag and event handler detection
- **Input Validation**: Length limits and character restrictions
- **Parameterized Queries**: All database operations use prepared statements

### 2. Rate Limiting
```java
@Component
public class RateLimitService {
    
    private final Map<String, AtomicInteger> requestCounts = new ConcurrentHashMap<>();
    private final Map<String, Long> lastResetTimes = new ConcurrentHashMap<>();
    
    public boolean allowRequest(String userId) {
        long now = System.currentTimeMillis();
        long resetTime = lastResetTimes.getOrDefault(userId, 0L);
        
        if (now - resetTime > 60000) { // 1 minute window
            requestCounts.put(userId, new AtomicInteger(0));
            lastResetTimes.put(userId, now);
        }
        
        AtomicInteger count = requestCounts.get(userId);
        return count.incrementAndGet() <= 10; // 10 requests per minute
    }
}
```

### 3. Error Handling
```java
@ControllerAdvice
public class GlobalExceptionHandler {
    
    @ExceptionHandler(SecurityException.class)
    public ResponseEntity<ErrorResponse> handleSecurityException(SecurityException e) {
        log.warn("Security violation: {}", e.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
            .body(new ErrorResponse("SECURITY_VIOLATION", e.getMessage()));
    }
    
    @ExceptionHandler(ChatException.class)
    public ResponseEntity<ErrorResponse> handleChatException(ChatException e) {
        log.error("Chat error: {}", e.getMessage());
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(new ErrorResponse("CHAT_ERROR", "An error occurred while processing your request"));
    }
}
```

## Testing Strategy

### 1. Security Tests
```java
@SpringBootTest
class InputSanitizationServiceTest {
    
    @Autowired
    private InputSanitizationService sanitizationService;
    
    @Test
    void shouldDetectSqlInjection() {
        assertThrows(SecurityException.class, () -> {
            sanitizationService.sanitizeInput("'; DROP TABLE users; --");
        });
    }
    
    @Test
    void shouldDetectXss() {
        assertThrows(SecurityException.class, () -> {
            sanitizationService.sanitizeInput("<script>alert('xss')</script>");
        });
    }
    
    @Test
    void shouldAllowValidInput() {
        String result = sanitizationService.sanitizeInput("How can I create a budget?");
        assertEquals("How can I create a budget?", result);
    }
}
```

### 2. Integration Tests
```java
@SpringBootTest
@AutoConfigureTestDatabase
class ChatControllerIntegrationTest {
    
    @Autowired
    private TestRestTemplate restTemplate;
    
    @Test
    void shouldProcessValidChatMessage() {
        ChatRequest request = new ChatRequest();
        request.setMessage("How can I create a budget?");
        
        ResponseEntity<ChatResponse> response = restTemplate.postForEntity(
            "/api/chat/send", request, ChatResponse.class);
        
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody().getMessage());
    }
    
    @Test
    void shouldRejectMaliciousInput() {
        ChatRequest request = new ChatRequest();
        request.setMessage("'; DROP TABLE users; --");
        
        ResponseEntity<ErrorResponse> response = restTemplate.postForEntity(
            "/api/chat/send", request, ErrorResponse.class);
        
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("SECURITY_VIOLATION", response.getBody().getCode());
    }
}
```

This JDBC-based backend provides robust security with comprehensive input sanitization, SQL injection prevention, and XSS protection while maintaining clean separation of concerns and proper error handling. 