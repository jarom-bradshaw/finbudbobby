# Claude API Proxy Implementation

## Overview
Add a Claude API proxy to the Spring Boot backend to handle CORS issues and secure API key management.

## Implementation

### 1. Add Dependencies to `pom.xml`
```xml
<!-- Add to your existing dependencies -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webflux</artifactId>
</dependency>
```

### 2. Create Claude API Controller
```java
@RestController
@RequestMapping("/api/claude")
@CrossOrigin(origins = "*") // Configure as needed
public class ClaudeApiController {
    
    @Value("${claude.api.key}")
    private String claudeApiKey;
    
    @Autowired
    private WebClient.Builder webClientBuilder;
    
    private final WebClient webClient;
    
    public ClaudeApiController(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder
            .baseUrl("https://api.anthropic.com")
            .defaultHeader("x-api-key", claudeApiKey)
            .defaultHeader("anthropic-version", "2023-06-01")
            .build();
    }
    
    @PostMapping("/chat")
    public ResponseEntity<ApiResponse<ClaudeResponseDTO>> sendMessage(
            @Valid @RequestBody ClaudeRequestDTO request) {
        try {
            // Get user's financial context
            FinancialContextDTO context = getFinancialContext();
            
            // Prepare messages for Claude
            List<ClaudeMessageDTO> messages = new ArrayList<>();
            
            // Add conversation history if available
            if (request.getConversationHistory() != null) {
                messages.addAll(request.getConversationHistory());
            }
            
            // Add current message with financial context
            String contextStr = formatFinancialContext(context);
            String userMessage = "Financial Context:\n" + contextStr + "\n\nUser Question: " + request.getMessage();
            
            messages.add(new ClaudeMessageDTO("user", userMessage));
            
            // Prepare Claude API request
            ClaudeApiRequestDTO claudeRequest = new ClaudeApiRequestDTO(
                "claude-3-5-sonnet-20241022",
                1000,
                messages,
                getCFPSystemPrompt()
            );
            
            // Call Claude API
            ClaudeApiResponseDTO claudeResponse = webClient.post()
                .uri("/v1/messages")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(claudeRequest)
                .retrieve()
                .bodyToMono(ClaudeApiResponseDTO.class)
                .block();
            
            if (claudeResponse != null && claudeResponse.getContent() != null && 
                !claudeResponse.getContent().isEmpty()) {
                
                String cfpResponse = claudeResponse.getContent().get(0).getText();
                
                return ResponseEntity.ok(new ApiResponse<>(
                    "SUCCESS",
                    "CFP response generated successfully",
                    new ClaudeResponseDTO(cfpResponse, new Date())
                ));
            } else {
                throw new RuntimeException("Invalid response from Claude API");
            }
            
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(new ApiResponse<>("ERROR", e.getMessage(), null));
        }
    }
    
    @GetMapping("/insights")
    public ResponseEntity<ApiResponse<List<FinancialInsightDTO>>> getFinancialInsights() {
        try {
            FinancialContextDTO context = getFinancialContext();
            List<FinancialInsightDTO> insights = generateInsights(context);
            
            return ResponseEntity.ok(new ApiResponse<>(
                "SUCCESS",
                "Financial insights generated successfully",
                insights
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(new ApiResponse<>("ERROR", e.getMessage(), null));
        }
    }
    
    private FinancialContextDTO getFinancialContext() {
        // Implement to get user's financial data from your database
        // This should call your existing services to get accounts, transactions, etc.
        return new FinancialContextDTO();
    }
    
    private String formatFinancialContext(FinancialContextDTO context) {
        // Format financial context for Claude
        StringBuilder sb = new StringBuilder();
        sb.append("Current Financial Summary:\n");
        // Add formatted financial data
        return sb.toString();
    }
    
    private String getCFPSystemPrompt() {
        return """
            You are a Certified Financial Planner (CFP) with over 15 years of experience helping individuals and families achieve their financial goals. You provide personalized, ethical, and comprehensive financial advice.
            
            Your expertise includes:
            - Retirement planning and investment strategies
            - Budgeting and cash flow management
            - Debt management and credit optimization
            - Tax planning and optimization
            - Insurance planning and risk management
            - Estate planning considerations
            - Education funding strategies
            - Emergency fund planning
            
            Guidelines for your responses:
            1. Always act in the client's best interest (fiduciary duty)
            2. Provide educational, actionable advice
            3. Ask clarifying questions when needed
            4. Consider the client's risk tolerance and time horizon
            5. Explain complex concepts in simple terms
            6. Recommend consulting with licensed professionals for specific legal/tax advice
            7. Be encouraging and supportive while remaining professional
            8. Use the client's financial data when available to provide personalized insights
            
            Remember: You cannot provide specific investment recommendations or guarantee returns, but you can educate about investment principles and strategies.
            """;
    }
    
    private List<FinancialInsightDTO> generateInsights(FinancialContextDTO context) {
        List<FinancialInsightDTO> insights = new ArrayList<>();
        
        // Implement insight generation logic based on financial context
        // Example: emergency fund analysis, debt priority, savings rate, etc.
        
        return insights;
    }
}
```

### 3. Create DTOs
```java
// ClaudeRequestDTO.java
public record ClaudeRequestDTO(
    String message,
    List<ClaudeMessageDTO> conversationHistory
) {}

// ClaudeResponseDTO.java
public record ClaudeResponseDTO(
    String message,
    Date timestamp
) {}

// ClaudeMessageDTO.java
public record ClaudeMessageDTO(
    String role,
    String content
) {}

// ClaudeApiRequestDTO.java
public record ClaudeApiRequestDTO(
    String model,
    Integer maxTokens,
    List<ClaudeMessageDTO> messages,
    String system
) {}

// ClaudeApiResponseDTO.java
public record ClaudeApiResponseDTO(
    List<ClaudeContentDTO> content
) {}

// ClaudeContentDTO.java
public record ClaudeContentDTO(
    String type,
    String text
) {}

// FinancialContextDTO.java
public record FinancialContextDTO(
    List<AccountDTO> accounts,
    List<TransactionDTO> transactions,
    List<BudgetDTO> budgets,
    List<GoalDTO> goals,
    List<DebtDTO> debts,
    List<InvestmentDTO> investments
) {}

// FinancialInsightDTO.java
public record FinancialInsightDTO(
    String title,
    String description,
    String type,
    String priority
) {}
```

### 4. Add Configuration
```yaml
# application.yml
claude:
  api:
    key: ${CLAUDE_API_KEY:your-claude-api-key-here}
```

### 5. Add WebClient Configuration
```java
@Configuration
public class WebClientConfig {
    
    @Bean
    public WebClient.Builder webClientBuilder() {
        return WebClient.builder();
    }
}
```

## Frontend Changes

Update the frontend to use the backend proxy instead of calling Claude directly:

```javascript
// In claudeApi.js, change the API call to use your backend
const response = await fetch(`${API_BASE_URL}/claude/chat`, {
  method: 'POST',
  headers: createHeaders(),
  body: JSON.stringify({
    message: userMessage,
    conversationHistory: this.conversationHistory.slice(-10)
  }),
});
```

## Security Benefits

1. **API Key Security**: Claude API key is stored on the server, not exposed to the client
2. **CORS Resolution**: No more CORS issues since calls go through your backend
3. **Rate Limiting**: Can implement rate limiting on your backend
4. **Logging**: Can log all Claude API calls for monitoring
5. **Authentication**: Can require user authentication before allowing Claude access

## Environment Variables

Set the `CLAUDE_API_KEY` environment variable in your backend:
```bash
export CLAUDE_API_KEY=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
``` 