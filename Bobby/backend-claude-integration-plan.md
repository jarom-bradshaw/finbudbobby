# Spring Boot Backend - Claude API Integration Plan

## Overview
This plan outlines the complete backend structure needed to integrate Claude API with your FunBank financial planning application, providing secure, scalable AI chat functionality.

## Project Structure

```
src/main/java/com/funbank/
├── FunBankApplication.java
├── config/
│   ├── ClaudeConfig.java
│   ├── SecurityConfig.java
│   └── CorsConfig.java
├── controller/
│   ├── ChatController.java
│   ├── AuthController.java
│   └── FinancialDataController.java
├── service/
│   ├── ClaudeService.java
│   ├── ChatService.java
│   ├── FinancialContextService.java
│   └── UserService.java
├── repository/
│   ├── ChatRepository.java
│   ├── ConversationRepository.java
│   ├── UserRepository.java
│   └── FinancialDataRepository.java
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
├── exception/
│   ├── ClaudeApiException.java
│   ├── ChatException.java
│   └── GlobalExceptionHandler.java
└── util/
    ├── ClaudePromptBuilder.java
    ├── FinancialContextBuilder.java
    └── SecurityUtil.java
```

## Core Components

### 1. Configuration Layer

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

#### **SecurityConfig.java**
```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/api/chat/**").authenticated()
                .anyRequest().authenticated()
            )
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }
}
```

### 2. Model Layer

#### **ChatMessage.java**
```java
@Entity
@Table(name = "chat_messages")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "conversation_id")
    private Conversation conversation;
    
    @Enumerated(EnumType.STRING)
    private MessageRole role; // USER, ASSISTANT, SYSTEM
    
    private String content;
    private LocalDateTime timestamp;
    private String messageType; // welcome, cfp, fallback
    
    @PrePersist
    protected void onCreate() {
        timestamp = LocalDateTime.now();
    }
}
```

#### **Conversation.java**
```java
@Entity
@Table(name = "conversations")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Conversation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;
    
    private String name;
    private LocalDateTime createdAt;
    private LocalDateTime lastUpdated;
    
    @OneToMany(mappedBy = "conversation", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @OrderBy("timestamp ASC")
    private List<ChatMessage> messages = new ArrayList<>();
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        lastUpdated = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        lastUpdated = LocalDateTime.now();
    }
}
```

#### **ClaudeRequest.java**
```java
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ClaudeRequest {
    private String model;
    private int maxTokens;
    private List<ClaudeMessage> messages;
    private String system;
}
```

#### **ClaudeResponse.java**
```java
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ClaudeResponse {
    private String id;
    private String type;
    private String role;
    private List<ClaudeContent> content;
    private ClaudeUsage usage;
    private String model;
    private String stopReason;
    private String stopSequence;
}
```

### 3. Service Layer

#### **ClaudeService.java**
```java
@Service
@Slf4j
public class ClaudeService {
    
    @Autowired
    private ClaudeConfig claudeConfig;
    
    @Autowired
    private RestTemplate restTemplate;
    
    @Autowired
    private FinancialContextService financialContextService;
    
    public ClaudeResponse sendMessage(String userMessage, List<ChatMessage> conversationHistory, Long userId) {
        try {
            // Build financial context
            FinancialContext context = financialContextService.buildFinancialContext(userId);
            
            // Build Claude request
            ClaudeRequest request = buildClaudeRequest(userMessage, conversationHistory, context);
            
            // Send to Claude API
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("x-api-key", claudeConfig.getApiKey());
            headers.set("anthropic-version", "2023-06-01");
            
            HttpEntity<ClaudeRequest> entity = new HttpEntity<>(request, headers);
            
            ResponseEntity<ClaudeResponse> response = restTemplate.exchange(
                claudeConfig.getApiUrl(),
                HttpMethod.POST,
                entity,
                ClaudeResponse.class
            );
            
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                return response.getBody();
            } else {
                throw new ClaudeApiException("Failed to get response from Claude API");
            }
            
        } catch (Exception e) {
            log.error("Error calling Claude API", e);
            throw new ClaudeApiException("Error communicating with Claude API: " + e.getMessage());
        }
    }
    
    private ClaudeRequest buildClaudeRequest(String userMessage, List<ChatMessage> history, FinancialContext context) {
        List<ClaudeMessage> messages = new ArrayList<>();
        
        // Add conversation history (last 10 messages)
        List<ChatMessage> recentHistory = history.stream()
            .skip(Math.max(0, history.size() - 10))
            .collect(Collectors.toList());
            
        for (ChatMessage msg : recentHistory) {
            messages.add(new ClaudeMessage(msg.getRole().toString().toLowerCase(), msg.getContent()));
        }
        
        // Add current user message
        messages.add(new ClaudeMessage("user", userMessage));
        
        // Build system prompt with financial context
        String systemPrompt = buildSystemPrompt(context);
        
        return new ClaudeRequest(
            claudeConfig.getModel(),
            claudeConfig.getMaxTokens(),
            messages,
            systemPrompt
        );
    }
    
    private String buildSystemPrompt(FinancialContext context) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("You are a Certified Financial Planner (CFP) with over 15 years of experience. ");
        prompt.append("Provide personalized, ethical, and comprehensive financial advice.\n\n");
        
        if (context != null && !context.isEmpty()) {
            prompt.append("Current Financial Context:\n");
            prompt.append(context.toString());
            prompt.append("\n\n");
        }
        
        prompt.append("Guidelines:\n");
        prompt.append("1. Always act in the client's best interest\n");
        prompt.append("2. Provide educational, actionable advice\n");
        prompt.append("3. Ask clarifying questions when needed\n");
        prompt.append("4. Consider risk tolerance and time horizon\n");
        prompt.append("5. Explain complex concepts simply\n");
        prompt.append("6. Recommend consulting professionals for legal/tax advice\n");
        prompt.append("7. Be encouraging and professional\n");
        
        return prompt.toString();
    }
}
```

#### **ChatService.java**
```java
@Service
@Transactional
@Slf4j
public class ChatService {
    
    @Autowired
    private ClaudeService claudeService;
    
    @Autowired
    private ConversationRepository conversationRepository;
    
    @Autowired
    private ChatRepository chatRepository;
    
    public ChatResponse processMessage(ChatRequest request, Long userId) {
        try {
            // Get or create conversation
            Conversation conversation = getOrCreateConversation(request.getConversationId(), userId);
            
            // Save user message
            ChatMessage userMessage = saveMessage(conversation, MessageRole.USER, request.getMessage());
            
            // Get conversation history
            List<ChatMessage> history = chatRepository.findByConversationOrderByTimestampAsc(conversation);
            
            // Get AI response from Claude
            ClaudeResponse claudeResponse = claudeService.sendMessage(
                request.getMessage(), 
                history, 
                userId
            );
            
            // Extract AI response
            String aiResponse = extractAiResponse(claudeResponse);
            
            // Save AI message
            ChatMessage aiMessage = saveMessage(conversation, MessageRole.ASSISTANT, aiResponse);
            
            // Update conversation
            conversation.setLastUpdated(LocalDateTime.now());
            conversationRepository.save(conversation);
            
            return ChatResponse.builder()
                .status("SUCCESS")
                .message(aiResponse)
                .conversationId(conversation.getId())
                .timestamp(LocalDateTime.now())
                .build();
                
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
            return conversationRepository.findByIdAndUserId(conversationId, userId)
                .orElseThrow(() -> new ChatException("Conversation not found"));
        } else {
            Conversation newConversation = new Conversation();
            newConversation.setUser(new User(userId));
            newConversation.setName("Financial Chat " + System.currentTimeMillis());
            return conversationRepository.save(newConversation);
        }
    }
    
    private ChatMessage saveMessage(Conversation conversation, MessageRole role, String content) {
        ChatMessage message = new ChatMessage();
        message.setConversation(conversation);
        message.setRole(role);
        message.setContent(content);
        message.setMessageType(role == MessageRole.ASSISTANT ? "cfp" : "user");
        
        return chatRepository.save(message);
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

#### **FinancialContextService.java**
```java
@Service
@Slf4j
public class FinancialContextService {
    
    @Autowired
    private AccountRepository accountRepository;
    
    @Autowired
    private TransactionRepository transactionRepository;
    
    @Autowired
    private GoalRepository goalRepository;
    
    @Autowired
    private DebtRepository debtRepository;
    
    @Autowired
    private InvestmentRepository investmentRepository;
    
    public FinancialContext buildFinancialContext(Long userId) {
        try {
            FinancialContext context = new FinancialContext();
            
            // Get user's financial data
            List<Account> accounts = accountRepository.findByUserId(userId);
            List<Transaction> transactions = transactionRepository.findByUserIdOrderByDateDesc(userId);
            List<Goal> goals = goalRepository.findByUserId(userId);
            List<Debt> debts = debtRepository.findByUserId(userId);
            List<Investment> investments = investmentRepository.findByUserId(userId);
            
            // Calculate financial metrics
            double totalBalance = accounts.stream()
                .mapToDouble(Account::getBalance)
                .sum();
                
            double totalDebt = debts.stream()
                .mapToDouble(Debt::getCurrentBalance)
                .sum();
                
            double totalInvestments = investments.stream()
                .mapToDouble(inv -> inv.getQuantity() * inv.getCurrentPrice())
                .sum();
            
            // Build context string
            context.setTotalBalance(totalBalance);
            context.setTotalDebt(totalDebt);
            context.setTotalInvestments(totalInvestments);
            context.setNetWorth(totalBalance + totalInvestments - totalDebt);
            context.setAccounts(accounts);
            context.setGoals(goals);
            context.setDebts(debts);
            context.setRecentTransactions(transactions.subList(0, Math.min(5, transactions.size())));
            
            return context;
            
        } catch (Exception e) {
            log.error("Error building financial context", e);
            return new FinancialContext(); // Return empty context
        }
    }
}
```

### 4. Controller Layer

#### **ChatController.java**
```java
@RestController
@RequestMapping("/api/chat")
@Slf4j
public class ChatController {
    
    @Autowired
    private ChatService chatService;
    
    @Autowired
    private ConversationService conversationService;
    
    @PostMapping("/send")
    public ResponseEntity<ChatResponse> sendMessage(
            @RequestBody ChatRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        try {
            Long userId = Long.parseLong(userDetails.getUsername());
            ChatResponse response = chatService.processMessage(request, userId);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Error processing chat message", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ChatResponse.builder()
                    .status("ERROR")
                    .message("An error occurred while processing your message")
                    .build());
        }
    }
    
    @GetMapping("/conversations")
    public ResponseEntity<List<ConversationDto>> getConversations(
            @AuthenticationPrincipal UserDetails userDetails) {
        
        try {
            Long userId = Long.parseLong(userDetails.getUsername());
            List<ConversationDto> conversations = conversationService.getUserConversations(userId);
            return ResponseEntity.ok(conversations);
            
        } catch (Exception e) {
            log.error("Error fetching conversations", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/conversations/{conversationId}/messages")
    public ResponseEntity<List<ChatMessage>> getConversationMessages(
            @PathVariable Long conversationId,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        try {
            Long userId = Long.parseLong(userDetails.getUsername());
            List<ChatMessage> messages = conversationService.getConversationMessages(conversationId, userId);
            return ResponseEntity.ok(messages);
            
        } catch (Exception e) {
            log.error("Error fetching conversation messages", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @PostMapping("/conversations")
    public ResponseEntity<ConversationDto> createConversation(
            @RequestBody CreateConversationRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        try {
            Long userId = Long.parseLong(userDetails.getUsername());
            ConversationDto conversation = conversationService.createConversation(request.getName(), userId);
            return ResponseEntity.ok(conversation);
            
        } catch (Exception e) {
            log.error("Error creating conversation", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @DeleteMapping("/conversations/{conversationId}")
    public ResponseEntity<Void> deleteConversation(
            @PathVariable Long conversationId,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        try {
            Long userId = Long.parseLong(userDetails.getUsername());
            conversationService.deleteConversation(conversationId, userId);
            return ResponseEntity.ok().build();
            
        } catch (Exception e) {
            log.error("Error deleting conversation", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
```

### 5. Repository Layer

#### **ConversationRepository.java**
```java
@Repository
public interface ConversationRepository extends JpaRepository<Conversation, Long> {
    
    List<Conversation> findByUserIdOrderByLastUpdatedDesc(Long userId);
    
    Optional<Conversation> findByIdAndUserId(Long id, Long userId);
    
    @Query("SELECT c FROM Conversation c WHERE c.user.id = :userId ORDER BY c.lastUpdated DESC")
    Page<Conversation> findUserConversations(@Param("userId") Long userId, Pageable pageable);
}
```

#### **ChatRepository.java**
```java
@Repository
public interface ChatRepository extends JpaRepository<ChatMessage, Long> {
    
    List<ChatMessage> findByConversationOrderByTimestampAsc(Conversation conversation);
    
    @Query("SELECT m FROM ChatMessage m WHERE m.conversation.id = :conversationId ORDER BY m.timestamp ASC")
    List<ChatMessage> findByConversationIdOrderByTimestampAsc(@Param("conversationId") Long conversationId);
    
    @Query("SELECT COUNT(m) FROM ChatMessage m WHERE m.conversation.id = :conversationId")
    long countByConversationId(@Param("conversationId") Long conversationId);
}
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
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true
    properties:
      hibernate:
        dialect: org.hibernate.dialect.H2Dialect
  h2:
    console:
      enabled: true
      path: /h2-console

claude:
  api-key: ${CLAUDE_API_KEY:your-claude-api-key}
  api-url: https://api.anthropic.com/v1/messages
  model: claude-3-5-sonnet-20241022
  max-tokens: 1000
  max-history-length: 20

logging:
  level:
    com.funbank: DEBUG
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
    
    <!-- Spring Data JPA -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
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
</dependencies>
```

## Security Considerations

### 1. API Key Management
- Store Claude API key in environment variables
- Use Spring Cloud Config for production
- Rotate API keys regularly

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

### 3. Input Validation
```java
@Validated
public class ChatRequest {
    
    @NotBlank(message = "Message cannot be empty")
    @Size(max = 1000, message = "Message too long")
    private String message;
    
    @NotNull(message = "Conversation ID is required")
    private Long conversationId;
}
```

## Testing Strategy

### 1. Unit Tests
- Test ClaudeService with mocked HTTP responses
- Test ChatService with mocked dependencies
- Test FinancialContextService with sample data

### 2. Integration Tests
- Test complete chat flow
- Test conversation management
- Test error handling

### 3. API Tests
- Test all endpoints with Postman/Insomnia
- Test authentication and authorization
- Test rate limiting

## Deployment Considerations

### 1. Environment Variables
```bash
export CLAUDE_API_KEY=your-actual-api-key
export SPRING_PROFILES_ACTIVE=production
export DATABASE_URL=your-production-database-url
```

### 2. Docker Configuration
```dockerfile
FROM openjdk:17-jdk-slim
COPY target/funbank-backend-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app.jar"]
```

### 3. Health Checks
```java
@Component
public class ClaudeHealthIndicator implements HealthIndicator {
    
    @Override
    public Health health() {
        try {
            // Test Claude API connectivity
            return Health.up().withDetail("claude-api", "Available").build();
        } catch (Exception e) {
            return Health.down().withDetail("claude-api", "Unavailable").build();
        }
    }
}
```

This backend structure provides a robust, scalable foundation for integrating Claude API with your FunBank application, with proper security, error handling, and conversation management. 