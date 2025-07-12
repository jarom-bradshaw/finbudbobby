// AI API integration through Spring Boot backend (Groq)
const BACKEND_BASE_URL = 'http://localhost:8080';

class AICFP {
  constructor() {
    this.conversationHistory = [];
    this.maxHistoryLength = 20; // Keep last 20 messages for context
  }

  // Add message to conversation history
  addToHistory(role, content) {
    this.conversationHistory.push({ role, content });
    
    // Keep conversation history manageable
    if (this.conversationHistory.length > this.maxHistoryLength) {
      this.conversationHistory = this.conversationHistory.slice(-this.maxHistoryLength);
    }
  }

  // Get user's financial context for personalized advice
  async getUserFinancialContext() {
    try {
      // Import here to avoid circular dependencies
      const { accountAPI, transactionAPI, budgetAPI, goalAPI, debtAPI, investmentAPI } = await import('./api.js');
      
      const [accounts, transactions, budgets, goals, debts, investments] = await Promise.all([
        accountAPI.getAccounts().catch(() => ({ data: [] })),
        transactionAPI.getTransactions().catch(() => ({ data: [] })),
        budgetAPI.getBudgets().catch(() => ({ data: [] })),
        goalAPI.getGoals().catch(() => ({ data: [] })),
        debtAPI.getDebts().catch(() => ({ data: [] })),
        investmentAPI.getInvestments().catch(() => ({ data: [] }))
      ]);

      return {
        accounts: accounts.data || [],
        transactions: transactions.data || [],
        budgets: budgets.data || [],
        goals: goals.data || [],
        debts: debts.data || [],
        investments: investments.data || []
      };
    } catch (error) {
      console.warn('Could not fetch financial context:', error);
      return {};
    }
  }

  // Send message to AI through backend
  async sendMessage(userMessage) {
    try {
      // Get user's financial context
      const financialContext = await this.getUserFinancialContext();
      
      // Prepare history for backend (last 10 messages)
      const history = this.conversationHistory.slice(-10).map(msg => ({
        role: msg.role.toUpperCase(),
        content: msg.content
      }));

      // Get user ID from localStorage or use default
      const userId = this.getUserId();

      // Send request to backend
      const response = await fetch(`${BACKEND_BASE_URL}/api/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}`
        },
        body: JSON.stringify({
          message: userMessage,
          userId: userId,
          history: history
        })
      });

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error('Rate limit exceeded. Please try again later.');
        } else if (response.status === 401) {
          throw new Error('Authentication required. Please log in.');
        } else {
          throw new Error(`Backend error: ${response.status} ${response.statusText}`);
        }
      }

      const data = await response.json();
      
      if (data.status === 'SUCCESS' || data.status === 'FALLBACK') {
        // Extract message from the correct path in the response and clean up escape sequences
        let cfpResponse = data.data?.content?.[0]?.text || data.data?.message || 'I apologize, but I received an empty response. Please try again.';
        
        // Clean up common escape sequences that might be in the response
        cfpResponse = cfpResponse
          .replace(/\\n\\n/g, '\n\n')  // Convert double escaped newlines
          .replace(/\\n/g, '\n')      // Convert single escaped newlines
          .replace(/\\"/g, '"')       // Convert escaped quotes
          .replace(/\\'/g, "'")       // Convert escaped single quotes
          .replace(/\\\\/g, '\\');    // Convert escaped backslashes
        
        // Add to conversation history
        this.addToHistory('user', userMessage);
        this.addToHistory('assistant', cfpResponse);
        
        return {
          status: data.status,
          data: {
            message: cfpResponse,
            timestamp: new Date().toISOString(),
            financialContext: financialContext
          }
        };
      } else {
        throw new Error('Invalid response from backend');
      }

    } catch (error) {
      console.error('AI API error:', error);
      
      // Enhanced fallback response with financial context
      const financialContext = await this.getUserFinancialContext();
      let fallbackResponse = `I apologize, but I'm having trouble connecting to my advanced financial planning system right now due to a technical issue. 

However, I can still provide you with helpful financial guidance based on your current situation. `;

      if (financialContext.accounts && financialContext.accounts.length > 0) {
        const totalBalance = financialContext.accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0);
        const totalDebt = financialContext.debts.reduce((sum, debt) => sum + (debt.currentBalance || 0), 0);
        
        fallbackResponse += `\n\nBased on your financial data:\n`;
        fallbackResponse += `- Total Account Balance: $${totalBalance.toLocaleString()}\n`;
        fallbackResponse += `- Total Debt: $${totalDebt.toLocaleString()}\n`;
        fallbackResponse += `- Net Worth: $${(totalBalance - totalDebt).toLocaleString()}\n\n`;
        
        // Add personalized advice based on data
        if (totalDebt > 0) {
          fallbackResponse += `💡 **Quick Tip**: Consider prioritizing high-interest debt payments before investing. The average credit card APR is 16-20%, which is higher than most investment returns.\n\n`;
        }
        
        if (totalBalance < 10000) {
          fallbackResponse += `💡 **Quick Tip**: Focus on building your emergency fund to 3-6 months of expenses before making major investments.\n\n`;
        }
      }

      fallbackResponse += `What specific financial topic would you like to discuss? I can provide guidance on:
- Budgeting and saving strategies
- Debt management approaches  
- Investment principles
- Retirement planning basics
- Emergency fund planning
- Financial goal setting

Please let me know what you'd like to focus on!`;

      return {
        status: 'FALLBACK',
        data: {
          message: fallbackResponse,
          timestamp: new Date().toISOString(),
          error: error.message
        }
      };
    }
  }

  // Check rate limit (removed - Groq has generous limits)
  async checkRateLimit() {
    try {
      // Groq has generous rate limits, so we'll return a success response
      return {
        status: 'SUCCESS',
        data: {
          remainingRequests: 999,
          resetTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours from now
        }
      };
    } catch (error) {
      console.error('Rate limit check error:', error);
      return {
        status: 'ERROR',
        data: {
          remainingRequests: 0,
          error: error.message
        }
      };
    }
  }

  // Get user ID from localStorage or generate a temporary one
  getUserId() {
    let userId = localStorage.getItem('userId');
    if (!userId) {
      // Generate a temporary user ID for demo purposes
      userId = Math.floor(Math.random() * 1000000) + 1;
      localStorage.setItem('userId', userId.toString());
    }
    return parseInt(userId);
  }

  // Get conversation history
  getConversationHistory() {
    return this.conversationHistory;
  }

  // Clear conversation history
  clearConversation() {
    this.conversationHistory = [];
  }

  // Get financial insights based on user data
  async getFinancialInsights() {
    try {
      const context = await this.getUserFinancialContext();
      
      if (!context.accounts || context.accounts.length === 0) {
        return {
          status: 'SUCCESS',
          data: {
            insights: [
              {
                title: 'Welcome to Financial Planning!',
                description: 'Start by adding your accounts and financial information to get personalized insights.',
                type: 'info',
                priority: 'high'
              }
            ]
          }
        };
      }

      const totalBalance = context.accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0);
      const totalDebt = context.debts.reduce((sum, debt) => sum + (debt.currentBalance || 0), 0);
      const savingsRate = context.transactions.length > 0 ? 
        context.transactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0) / 
        context.transactions.reduce((sum, t) => sum + Math.abs(t.amount), 0) * 100 : 0;

      const insights = [];

      // Emergency fund analysis
      const monthlyExpenses = context.transactions
        .filter(t => t.amount < 0)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0) / 3; // Estimate monthly from last 3 months
      
      const emergencyFund = context.accounts
        .filter(acc => acc.accountType === 'SAVINGS')
        .reduce((sum, acc) => sum + (acc.balance || 0), 0);

      if (emergencyFund < monthlyExpenses * 3) {
        insights.push({
          title: 'Emergency Fund Needs Attention',
          description: `Your emergency fund ($${emergencyFund.toLocaleString()}) should cover 3-6 months of expenses. Consider building it to $${(monthlyExpenses * 6).toLocaleString()}.`,
          type: 'warning',
          priority: 'high'
        });
      }

      // Debt analysis
      if (totalDebt > 0) {
        const highInterestDebt = context.debts.filter(debt => debt.interestRate > 10);
        if (highInterestDebt.length > 0) {
          insights.push({
            title: 'High-Interest Debt Priority',
            description: `You have ${highInterestDebt.length} high-interest debts. Consider prioritizing paying these off before investing.`,
            type: 'warning',
            priority: 'medium'
          });
        }
      }

      // Savings rate analysis
      if (savingsRate < 20) {
        insights.push({
          title: 'Savings Rate Improvement',
          description: `Your current savings rate is ${savingsRate.toFixed(1)}%. Aim for 20% or higher for better financial security.`,
          type: 'info',
          priority: 'medium'
        });
      }

      // Investment opportunity
      if (totalBalance > 10000 && context.investments.length === 0) {
        insights.push({
          title: 'Investment Opportunity',
          description: 'Consider starting an investment portfolio to grow your wealth over time.',
          type: 'opportunity',
          priority: 'medium'
        });
      }

      return {
        status: 'SUCCESS',
        data: {
          insights: insights.length > 0 ? insights : [
            {
              title: 'Great Financial Health!',
              description: 'Your financial situation looks good. Keep up the great work!',
              type: 'success',
              priority: 'low'
            }
          ]
        }
      };

    } catch (error) {
      console.error('Error generating insights:', error);
      return {
        status: 'ERROR',
        data: {
          insights: [
            {
              title: 'Unable to Generate Insights',
              description: 'There was an error analyzing your financial data. Please try again later.',
              type: 'error',
              priority: 'low'
            }
          ]
        }
      };
    }
  }
}

// Create singleton instance
const aiCFP = new AICFP();

export default aiCFP; 