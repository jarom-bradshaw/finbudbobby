import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import aiCFP from '../utils/aiApi';
import ReactMarkdown from 'react-markdown';
import PageHeader from './PageHeader';
import PageFooter from './PageFooter';
import DesktopSidebar from './DesktopSidebar';
import MobileSidebar from './MobileSidebar';

const Chat = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm your Certified Financial Planner (CFP) AI assistant. I can help you with personalized financial advice, budgeting strategies, investment planning, debt management, and comprehensive financial planning. I'll analyze your financial data to provide tailored recommendations. What would you like to discuss today?",
      sender: 'ai',
      timestamp: new Date().toISOString(),
      type: 'welcome'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [insights, setInsights] = useState([]);
  const [showInsights, setShowInsights] = useState(false);
  const [showQuickTips, setShowQuickTips] = useState(true);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [chatHistory, setChatHistory] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [currentConversationId, setCurrentConversationId] = useState('default');
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [showConversationsList, setShowConversationsList] = useState(false);
  const { user, logout } = useAuth();
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Quick financial tips
  const quickTips = [
    {
      id: 1,
      title: "Emergency Fund",
      tip: "Aim to save 3-6 months of expenses in an emergency fund",
      category: "savings"
    },
    {
      id: 2,
      title: "50/30/20 Rule",
      tip: "50% needs, 30% wants, 20% savings and debt repayment",
      category: "budgeting"
    },
    {
      id: 3,
      title: "Debt Snowball",
      tip: "Pay off smallest debts first to build momentum",
      category: "debt"
    },
    {
      id: 4,
      title: "Compound Interest",
      tip: "Start investing early to benefit from compound growth",
      category: "investing"
    },
    {
      id: 5,
      title: "Credit Score",
      tip: "Keep credit utilization below 30% for better scores",
      category: "credit"
    },
    {
      id: 6,
      title: "Retirement",
      tip: "Contribute at least 10-15% of income to retirement",
      category: "retirement"
    }
  ];

  // Suggested questions
  const suggestedQuestions = [
    {
      id: 1,
      question: "How can I create a budget?",
      category: "budgeting"
    },
    {
      id: 2,
      question: "What's the best way to pay off my debt?",
      category: "debt"
    },
    {
      id: 3,
      question: "How much should I save for retirement?",
      category: "retirement"
    },
    {
      id: 4,
      question: "What's a good emergency fund amount?",
      category: "savings"
    },
    {
      id: 5,
      question: "How can I improve my credit score?",
      category: "credit"
    },
    {
      id: 6,
      question: "What investment options should I consider?",
      category: "investing"
    }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load financial insights and conversations on component mount
  useEffect(() => {
    loadFinancialInsights();
    loadConversations();
  }, []);

  const loadFinancialInsights = async () => {
    try {
      const response = await aiCFP.getFinancialInsights();
      if (response.status === 'SUCCESS') {
        setInsights(response.data.insights);
      }
    } catch (error) {
      console.error('Error loading insights:', error);
    }
  };

  const loadConversations = () => {
    const savedConversations = localStorage.getItem('financialConversations');
    if (savedConversations) {
      try {
        const parsed = JSON.parse(savedConversations);
        setConversations(parsed);
        // Set the most recent conversation as current
        if (parsed.length > 0) {
          const mostRecent = parsed.sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated))[0];
          setCurrentConversationId(mostRecent.id);
          setMessages(mostRecent.messages);
        } else {
          // If no saved conversations, create a default one
          createDefaultConversation();
        }
      } catch (error) {
        console.error('Error loading conversations:', error);
        createDefaultConversation();
      }
    } else {
      // If no saved conversations exist, create a default one
      createDefaultConversation();
    }
  };

  const saveConversations = (newConversations) => {
    try {
      localStorage.setItem('financialConversations', JSON.stringify(newConversations));
    } catch (error) {
      console.error('Error saving conversations:', error);
    }
  };

  const createDefaultConversation = () => {
    const defaultConversation = {
      id: 'default',
      name: 'Financial Chat 1',
      messages: [
        {
          id: 1,
          text: "Hello! I'm your Certified Financial Planner (CFP) AI assistant. I can help you with personalized financial advice, budgeting strategies, investment planning, debt management, and comprehensive financial planning. I'll analyze your financial data to provide tailored recommendations. What would you like to discuss today?",
          sender: 'ai',
          timestamp: new Date().toISOString(),
          type: 'welcome'
        }
      ],
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString()
    };

    setConversations([defaultConversation]);
    setCurrentConversationId('default');
    setMessages(defaultConversation.messages);
    saveConversations([defaultConversation]);
  };

  const createNewConversation = () => {
    const newConversation = {
      id: Date.now().toString(),
      name: `Financial Chat ${conversations.length + 1}`,
      messages: [
        {
          id: 1,
          text: "Hello! I'm your Certified Financial Planner (CFP) AI assistant. I can help you with personalized financial advice, budgeting strategies, investment planning, debt management, and comprehensive financial planning. I'll analyze your financial data to provide tailored recommendations. What would you like to discuss today?",
          sender: 'ai',
          timestamp: new Date().toISOString(),
          type: 'welcome'
        }
      ],
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString()
    };

    const updatedConversations = [newConversation, ...conversations];
    setConversations(updatedConversations);
    setCurrentConversationId(newConversation.id);
    setMessages(newConversation.messages);
    setShowSuggestions(true);
    saveConversations(updatedConversations);
    aiCFP.clearConversation();
    setShowNewChatModal(false);
  };

  const switchConversation = (conversationId) => {
    const conversation = conversations.find(c => c.id === conversationId);
    if (conversation) {
      setCurrentConversationId(conversationId);
      setMessages(conversation.messages);
      setShowSuggestions(conversation.messages.length <= 1);
      aiCFP.clearConversation();
      // Rebuild conversation history for AI
      conversation.messages.forEach(msg => {
        if (msg.sender === 'user') {
          aiCFP.addToHistory('user', msg.text);
        } else if (msg.sender === 'ai') {
          aiCFP.addToHistory('assistant', msg.text);
        }
      });
    }
  };

  const deleteConversation = (conversationId) => {
    const updatedConversations = conversations.filter(c => c.id !== conversationId);
    setConversations(updatedConversations);
    saveConversations(updatedConversations);
    
    // If we deleted the current conversation, create a new one
    if (conversationId === currentConversationId) {
      createNewConversation();
    }
  };

  const renameConversation = (conversationId, newName) => {
    const updatedConversations = conversations.map(c => 
      c.id === conversationId ? { ...c, name: newName } : c
    );
    setConversations(updatedConversations);
    saveConversations(updatedConversations);
  };

  const updateCurrentConversation = (newMessages) => {
    const updatedConversations = conversations.map(c => 
      c.id === currentConversationId 
        ? { 
            ...c, 
            messages: newMessages, 
            lastUpdated: new Date().toISOString() 
          }
        : c
    );
    setConversations(updatedConversations);
    saveConversations(updatedConversations);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date().toISOString(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputMessage('');
    setLoading(true);
    setError('');
    setShowSuggestions(false);

    try {
      const response = await aiCFP.sendMessage(inputMessage);
      
      if (response.status === 'SUCCESS' || response.status === 'FALLBACK') {
        const aiMessage = {
          id: Date.now() + 1,
          text: response.data.message,
          sender: 'ai',
          timestamp: new Date().toISOString(),
          type: response.status === 'FALLBACK' ? 'fallback' : 'cfp'
        };
        
        const finalMessages = [...newMessages, aiMessage];
        setMessages(finalMessages);
        updateCurrentConversation(finalMessages);
        
        // Refresh insights after conversation
        if (response.status === 'SUCCESS') {
          loadFinancialInsights();
        }
      } else {
        throw new Error('Failed to get response from CFP');
      }
    } catch (err) {
      setError('I apologize, but I\'m having trouble connecting right now. Please try again in a moment.');
      console.error('Chat error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickQuestion = (question) => {
    setInputMessage(question);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const handleClearConversation = () => {
    createNewConversation();
  };

  const exportChatHistory = () => {
    const currentConversation = conversations.find(c => c.id === currentConversationId);
    if (!currentConversation) return;

    const chatData = {
      exportDate: new Date().toISOString(),
      conversationName: currentConversation.name,
      messages: currentConversation.messages,
      insights: insights
    };
    
    const blob = new Blob([JSON.stringify(chatData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentConversation.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getInsightIcon = (type) => {
    switch (type) {
      case 'warning':
        return '⚠️';
      case 'success':
        return '✅';
      case 'info':
        return 'ℹ️';
      case 'opportunity':
        return '💡';
      case 'error':
        return '❌';
      default:
        return '📊';
    }
  };

  const getInsightColor = (type) => {
    switch (type) {
      case 'warning':
        return 'border-yellow-400 bg-yellow-50';
      case 'success':
        return 'border-green-400 bg-green-50';
      case 'info':
        return 'border-blue-400 bg-blue-50';
      case 'opportunity':
        return 'border-purple-400 bg-purple-50';
      case 'error':
        return 'border-red-400 bg-red-50';
      default:
        return 'border-gray-400 bg-gray-50';
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'budgeting':
        return 'bg-blue-100 text-blue-800';
      case 'debt':
        return 'bg-red-100 text-red-800';
      case 'investing':
        return 'bg-green-100 text-green-800';
      case 'savings':
        return 'bg-purple-100 text-purple-800';
      case 'credit':
        return 'bg-yellow-100 text-yellow-800';
      case 'retirement':
        return 'bg-indigo-100 text-indigo-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <>
      <DesktopSidebar />
      <MobileSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="lg:pl-64 flex flex-col flex-1 min-h-screen">
        <PageHeader />
        {/* Hamburger button for mobile */}
        <div className="sticky top-0 z-20 lg:hidden bg-white border-b border-gray-200 shadow-sm">
          <div className="flex items-center justify-between px-4 py-3">
            {/* Hamburger button on the left */}
          <button
            type="button"
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 transition-colors"
            onClick={() => setIsSidebarOpen(true)}
              style={{ minWidth: 40 }}
          >
            <span className="sr-only">Open sidebar</span>
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
            {/* Centered logo and text */}
            <div className="flex items-center space-x-2 flex-1 justify-center">
              <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="text-lg font-semibold text-gray-900">CFP AI</span>
            </div>
            {/* No right spacer needed */}
          </div>
        </div>
        {/* Main content */}
        <main className="flex-1">
          {/* Chat Container */}
          <div className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
              {/* Chat Area */}
              <div className="lg:col-span-2">
                <div className={`flex transition-all duration-300 ${showConversationsList ? '' : ''}`} style={{ minHeight: '600px' }}>
                  {/* Sidebar as a left column */}
                  {showConversationsList && (
                    <aside
                      className="w-80 max-w-full bg-white shadow-lg border-r border-indigo-200 rounded-l-lg flex-shrink-0 flex flex-col"
                      tabIndex={-1}
                      aria-modal="true"
                      role="region"
                      aria-label="Conversations sidebar"
                    >
                      <div className="flex items-center px-4 py-4 border-b border-indigo-100">
                        <h3 className="text-lg font-semibold text-indigo-700">Conversations</h3>
                      </div>
                      <div className="p-4 space-y-3 overflow-y-auto flex-1" style={{ maxHeight: 'calc(100vh - 64px)' }}>
                        {conversations.map((conversation) => (
                          <div
                            key={conversation.id}
                            className={`group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all duration-200 shadow-sm ${
                              conversation.id === currentConversationId
                                ? 'bg-indigo-100 border border-indigo-300'
                                : 'bg-white border border-gray-200 hover:border-indigo-200 hover:shadow-md'
                            }`}
                            onClick={() => {
                              switchConversation(conversation.id);
                              setShowConversationsList(false);
                            }}
                          >
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  <div className={`w-3 h-3 rounded-full ${
                                    conversation.id === currentConversationId 
                                      ? 'bg-indigo-500' 
                                      : 'bg-gray-300'
                                  }`}></div>
                                <div>
                                  <h4 className="font-medium text-gray-900 text-sm">{conversation.name}</h4>
                                  <p className="text-xs text-gray-500">{formatDate(conversation.lastUpdated)}</p>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
                                  {conversation.messages.length - 1} messages
                                </span>
                                </div>
                              </div>
                              {/* Last message preview */}
                              <div className="text-xs text-gray-400 truncate mt-1">
                                {conversation.messages[conversation.messages.length - 1]?.text?.slice(0, 40) || ''}
                              </div>
                            </div>
                            <div className="flex items-center space-x-1 ml-3 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={e => {
                                  e.stopPropagation();
                                  const newName = prompt('Enter new name:', conversation.name);
                                  if (newName && newName.trim()) {
                                    renameConversation(conversation.id, newName.trim());
                                  }
                                }}
                                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                                title="Rename conversation"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>
                              <button
                                onClick={e => {
                                  e.stopPropagation();
                                  if (confirm('Are you sure you want to delete this conversation?')) {
                                    deleteConversation(conversation.id);
                                  }
                                }}
                                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                title="Delete conversation"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </aside>
                  )}
                  {/* Chat card, shrinks when sidebar is open */}
                  <div className={`flex-1 transition-all duration-300 ${showConversationsList ? 'ml-4' : ''}`} role="region" aria-label="Chat conversation area">
                    <div className="bg-white rounded-lg shadow h-full flex flex-col">
                      {/* Chat Header */}
                      <div className="border-b px-6 py-4 shadow-sm bg-white">
                        {/* Main Header Row */}
                        <div className="flex items-center mb-3">
                          {/* Hamburger button on the far left, toggles sidebar */}
                          <button
                            onClick={() => setShowConversationsList((prev) => !prev)}
                            className="inline-flex items-center justify-center w-10 h-10 rounded-md text-indigo-700 bg-indigo-50 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors mr-4"
                            title="Toggle conversations sidebar"
                            aria-label="Toggle conversations sidebar"
                            style={{ marginRight: '1rem' }}
                          >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                          </button>
                          {/* Title and subtitle, pushed right */}
                          <div className="flex-1 flex flex-col min-w-0">
                            <h2 className="text-xl font-bold text-gray-900 truncate">CFP AI Assistant</h2>
                            <p className="text-sm text-gray-500 truncate">Your personal financial planner</p>
                          </div>
                          {/* Action buttons on the far right */}
                          <div className="flex items-center space-x-3 ml-4">
                            <button
                              onClick={() => setShowNewChatModal(true)}
                              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                              aria-label="Start new chat"
                            >
                              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                              </svg>
                              New Chat
                            </button>
                          </div>
                        </div>
                        
                        {/* Secondary Actions Row */}
                        <div className="flex justify-between items-center">
                          <div className="flex items-center space-x-4">
                            <button
                              onClick={exportChatHistory}
                              className="inline-flex items-center px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
                              aria-label="Export chat history"
                            >
                              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                              Export Chat
                            </button>
                            <button
                              onClick={handleClearConversation}
                              className="inline-flex items-center px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
                              aria-label="Clear chat"
                            >
                              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                              Clear Chat
                            </button>
                          </div>
                          
                          {/* Current Conversation Info */}
                          {currentConversationId && currentConversationId !== 'default' && (
                            <div className="text-sm text-gray-500">
                              {conversations.find(c => c.id === currentConversationId)?.name || 'Current Chat'}
                            </div>
                          )}
                        </div>
                      </div>

                  {/* Messages Area */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-4" style={{ minHeight: '400px', maxHeight: '600px' }}>
                    {messages.map((message, idx) => {
                      const isUser = message.sender === 'user';
                      const isAI = message.sender === 'ai';
                      const showTail = idx === messages.length - 1 || messages[idx + 1]?.sender !== message.sender;
                      return (
                        <div
                          key={message.id}
                          className={`flex items-end ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}
                          style={{ transition: 'all 0.3s' }}
                        >
                          {/* Avatar */}
                          {!isUser && (
                            <div className="mr-2 flex-shrink-0">
                              <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              </div>
                            </div>
                          )}
                          {isUser && (
                            <div className="ml-2 flex-shrink-0">
                              <div className="w-8 h-8 bg-indigo-200 rounded-full flex items-center justify-center text-indigo-700 font-bold">
                                {user?.name?.[0]?.toUpperCase() || 'U'}
                              </div>
                            </div>
                          )}
                          {/* Bubble with tail */}
                          <div className={`relative max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                            isUser
                              ? 'bg-indigo-600 text-white ml-2'
                              : message.type === 'fallback'
                              ? 'bg-yellow-100 text-yellow-800 border border-yellow-300 mr-2'
                              : 'bg-gray-100 text-gray-900 mr-2'
                          } animate-fade-in`}>
                            <div className="text-sm prose prose-sm max-w-none">
                              <ReactMarkdown
                                components={{
                                  // Custom styling for different markdown elements
                                  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                                  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                                  em: ({ children }) => <em className="italic">{children}</em>,
                                  ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>,
                                  ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>,
                                  li: ({ children }) => <li className="text-sm">{children}</li>,
                                  h1: ({ children }) => <h1 className="text-lg font-bold mb-2">{children}</h1>,
                                  h2: ({ children }) => <h2 className="text-base font-semibold mb-2">{children}</h2>,
                                  h3: ({ children }) => <h3 className="text-sm font-semibold mb-1">{children}</h3>,
                                  blockquote: ({ children }) => <blockquote className="border-l-4 border-gray-300 pl-4 italic mb-2">{children}</blockquote>,
                                  code: ({ children }) => <code className="bg-gray-200 px-1 py-0.5 rounded text-xs">{children}</code>,
                                  pre: ({ children }) => <pre className="bg-gray-100 p-2 rounded text-xs overflow-x-auto mb-2">{children}</pre>,
                                }}
                              >
                                {message.text}
                              </ReactMarkdown>
                            </div>
                            {/* Tail */}
                            {showTail && (
                              <span className={`absolute bottom-0 ${isUser ? 'right-0' : 'left-0'} w-0 h-0 border-t-8 border-t-transparent ${isUser ? 'border-l-8 border-l-indigo-600' : 'border-r-8 border-r-gray-100'} ${isUser ? 'translate-x-1/2' : '-translate-x-1/2'}`}></span>
                            )}
                            <p className={`text-xs mt-2 ${isUser ? 'text-indigo-200' : 'text-gray-500'}`}>{formatTime(message.timestamp)}</p>
                          </div>
                        </div>
                      );
                    })}
                    
                    {loading && (
                      <div className="flex items-center space-x-2 px-6 py-2">
                        <div className="animate-bounce w-2 h-2 bg-indigo-400 rounded-full"></div>
                        <div className="animate-bounce w-2 h-2 bg-indigo-400 rounded-full delay-150"></div>
                        <div className="animate-bounce w-2 h-2 bg-indigo-400 rounded-full delay-300"></div>
                        <span className="text-xs text-gray-500 ml-2">AI is typing…</span>
                      </div>
                    )}
                    
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Error Display */}
                  {error && (
                    <div className="px-6 py-2">
                      <div className="text-red-600 text-sm text-center bg-red-50 p-2 rounded">{error}</div>
                    </div>
                  )}

                  {/* Input Area */}
                  <div className="border-t px-6 py-4 sticky bottom-0 bg-white z-10">
                    <form onSubmit={handleSendMessage} className="flex space-x-4">
                      <input
                        ref={inputRef}
                        type="text"
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        placeholder="Ask about your finances, budgeting, investments, debt management..."
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        disabled={loading}
                      />
                      <button
                        type="submit"
                        disabled={loading || !inputMessage.trim()}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Send
                      </button>
                    </form>
                    <div className="mt-2 text-xs text-gray-500 text-center">
                      Ask about budgeting tips, investment strategies, debt management, or financial planning
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Financial Insights Sidebar */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-lg shadow h-full">
                  <div className="border-b px-6 py-4">
                    <h3 className="text-lg font-semibold text-gray-900">AI-Generated Financial Insights</h3>
                    <p className="text-sm text-gray-500">Personalized recommendations based on your data</p>
                  </div>
                  
                  <div className="p-6 space-y-4">
                    {insights.length > 0 ? (
                      insights.map((insight, index) => (
                        <div
                          key={index}
                          className={`border-l-4 p-4 rounded-r-lg ${getInsightColor(insight.type)}`}
                        >
                          <div className="flex items-start space-x-3">
                            <span className="text-lg">{getInsightIcon(insight.type)}</span>
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-900">{insight.title}</h4>
                              <p className="text-sm text-gray-600 mt-1">{insight.description}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-gray-500 py-8">
                        <div className="text-4xl mb-2">📊</div>
                        <p>Loading financial insights...</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Suggested Questions */}
            {showSuggestions && (
              <div className="mt-6 bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Suggested Questions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {suggestedQuestions.map((suggestion) => (
                    <button
                      key={suggestion.id}
                      onClick={() => handleQuickQuestion(suggestion.question)}
                      className="text-left p-4 border border-gray-200 rounded-lg hover:border-indigo-300 hover:bg-indigo-50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-700">{suggestion.question}</span>
                        <span className={`ml-2 px-2 py-1 text-xs rounded-full ${getCategoryColor(suggestion.category)}`}>
                          {suggestion.category}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Financial Tips Row */}
            {showQuickTips && (
              <div className="mt-6 bg-white rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Quick Financial Tips</h3>
                  <button
                    onClick={() => setShowQuickTips(!showQuickTips)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    {showQuickTips ? '−' : '+'}
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                  {quickTips.map((tip) => (
                    <div key={tip.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="text-center">
                        <h4 className="font-medium text-gray-900 text-sm mb-2">{tip.title}</h4>
                        <p className="text-sm text-gray-600 mb-3">{tip.tip}</p>
                        <span className={`px-2 py-1 text-xs rounded-full ${getCategoryColor(tip.category)}`}>
                          {tip.category}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
        <PageFooter />
      </div>

      {/* New Chat Modal */}
      {showNewChatModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Start New Conversation</h3>
            <p className="text-sm text-gray-600 mb-6">
              This will create a new conversation and save your current one. You can always access your previous conversations later.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={createNewConversation}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium"
              >
                Start New Chat
              </button>
              <button
                onClick={() => setShowNewChatModal(false)}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-lg font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Chat; 