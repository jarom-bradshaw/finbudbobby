import { generateApiSummary, parseApiDocs, groupEndpointsByTag } from './src/utils/apiGenerator.js';
import fs from 'fs';

console.log('🔍 Analyzing API Integration Gaps...\n');

// Generate summary
const summary = generateApiSummary();

console.log('📊 API INTEGRATION SUMMARY');
console.log('=' .repeat(50));
console.log(`Total Backend Endpoints: ${summary.totalEndpoints}`);
console.log(`Current Frontend Endpoints: ${summary.missingEndpoints.current}`);
console.log(`Missing Endpoints: ${summary.missingEndpoints.missing}`);
console.log(`Integration Rate: ${Math.round(((summary.totalEndpoints - summary.missingEndpoints.missing) / summary.totalEndpoints) * 100)}%`);

console.log('\n📋 MISSING ENDPOINTS BY CATEGORY');
console.log('=' .repeat(50));

Object.entries(summary.groupedEndpoints).forEach(([category, endpoints]) => {
  console.log(`\n${category}:`);
  endpoints.forEach(endpoint => {
    const functionName = endpoint.operationId?.replace(/([A-Z])/g, '_$1').toLowerCase().replace(/^_/, '') || 'unknown';
    console.log(`  - ${functionName}: ${endpoint.summary || endpoint.operationId}`);
  });
});

console.log('\n🚨 CRITICAL MISSING ENDPOINTS');
console.log('=' .repeat(50));

const criticalEndpoints = [
  // Monte Carlo Simulations
  'runRiskAssessment', 'runRetirementPlanning', 'runPortfolioOptimization',
  'getSimulations', 'getSimulationResults', 'deleteSimulation',
  
  // Debt Strategies
  'getUserStrategies', 'createStrategy', 'getStrategyById', 'updateStrategy',
  'deleteStrategy', 'activateStrategy', 'calculateStrategyEffectiveness',
  'generateSnowballStrategy', 'generateAvalancheStrategy', 'compareStrategies',
  'getActiveStrategy',
  
  // Debt Reminders
  'getUserReminders', 'createReminder', 'getReminderById', 'updateReminder',
  'deleteReminder', 'snoozeReminder', 'enableReminder', 'disableReminder',
  'generateReminders', 'getUpcomingReminders', 'getRemindersByDebt', 'getActiveReminders',
  
  // Export
  'exportTransactions', 'exportReports', 'exportInvestments', 'exportGoals',
  'exportDebts', 'exportBudgets', 'exportAllData', 'getExportJobs',
  'getExportJob', 'cancelExportJob', 'getJobStatus', 'getJobProgress', 'downloadExportFile',
  
  // Financial Analysis
  'getFinancialTrends', 'getTransactionStatistics', 'getSpendingByMonth',
  'generateFinancialReport', 'getIncomeByCategory',
  
  // Advanced Transaction Management
  'getTransactionById', 'updateTransaction', 'deleteTransaction', 'patchTransaction',
  'getTransactionTrends', 'getMonthlyAnalysis', 'getTransactionsByAccount',
  'deleteTransactionsByAccount', 'withdraw', 'transfer', 'deposit',
  
  // Advanced Investment Management
  'getInvestment', 'updateInvestment', 'deleteInvestment', 'patchInvestment',
  'getInvestmentsByDateRange', 'updateCurrentPrice', 'getPortfolioValue',
  'getUnrealizedGainLoss', 'getCostBasis',
  
  // Advanced Debt Management
  'getDebtById', 'updateDebt', 'deleteDebt', 'patchDebt', 'getPaymentHistory',
  'makePayment', 'getTotalMinimumPayments', 'getTotalDebtAmount', 'getDebtSummary',
  'calculatePayoffTimeline', 'getDebtsByType', 'getDebtsByPriority', 'getDebtAnalysis',
  
  // Advanced User Management
  'patchProfile', 'deleteUserByUsername',
  
  // Advanced Goal Management
  'getGoal', 'updateGoal', 'deleteGoal', 'patchGoal', 'getGoalSummary',
  
  // Advanced Budget Management
  'getBudget', 'updateBudget', 'deleteBudget', 'patchBudget', 'getBudgetSummary',
  
  // Advanced Account Management
  'putAccount', 'deleteAccount', 'patchAccount', 'withdraw_1', 'transfer_1', 'deposit_1',
  
  // Advanced Category Management
  'getUserCategories', 'createCategory', 'getCategoryById', 'updateCategory',
  'deleteCategory', 'getSystemCategories', 'getCategoriesByType',
  
  // Analytics Controller
  'getTransactionAnalytics', 'getAnalyticsSummary', 'getSpendingAnalytics', 'getAccountAnalytics',
  
  // Dashboard Controller
  'getDashboard', 'getDashboardSummary',
  
  // Health Controller
  'health'
];

const missingCritical = criticalEndpoints.filter(endpoint => 
  summary.missingEndpoints.missingEndpoints.includes(endpoint)
);

console.log(`Found ${missingCritical.length} critical missing endpoints:`);
missingCritical.forEach(endpoint => {
  console.log(`  - ${endpoint}`);
});

// Generate detailed report
const report = {
  timestamp: new Date().toISOString(),
  summary: {
    totalBackendEndpoints: summary.totalEndpoints,
    currentFrontendEndpoints: summary.missingEndpoints.current,
    missingEndpoints: summary.missingEndpoints.missing,
    integrationRate: Math.round(((summary.totalEndpoints - summary.missingEndpoints.missing) / summary.totalEndpoints) * 100)
  },
  categories: summary.groupedEndpoints,
  missingEndpoints: summary.missingEndpoints.missingEndpoints,
  criticalMissing: missingCritical,
  recommendations: [
    '1. Prioritize Monte Carlo Simulations for advanced financial planning',
    '2. Implement Debt Strategies for comprehensive debt management',
    '3. Add Export functionality for data portability',
    '4. Complete Financial Analysis endpoints for better insights',
    '5. Add advanced CRUD operations for all entities',
    '6. Implement Debt Reminders for payment tracking',
    '7. Add comprehensive Analytics endpoints'
  ]
};

// Save report to file
fs.writeFileSync('api-integration-report.json', JSON.stringify(report, null, 2));
console.log('\n💾 Detailed report saved to: api-integration-report.json');

console.log('\n🎯 RECOMMENDATIONS');
console.log('=' .repeat(50));
report.recommendations.forEach(rec => console.log(rec));

console.log('\n✅ Analysis complete! Use the generated report to prioritize API integration.'); 