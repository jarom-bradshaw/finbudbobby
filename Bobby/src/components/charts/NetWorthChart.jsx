import React, { useState, useEffect } from 'react';
import { format, subMonths } from 'date-fns';

const NetWorthChart = ({ data = [], timeRange = '6M' }) => {
  const [chartData, setChartData] = useState([]);
  const [selectedRange, setSelectedRange] = useState(timeRange);

  useEffect(() => {
    if (data && data.length > 0) {
      // Use real account data to calculate net worth
      const totalNetWorth = data.reduce((sum, acc) => sum + (acc.balance || 0), 0);
      
      // Create historical data points (simplified - in real app would use actual historical data)
      const months = selectedRange === '6M' ? 6 : selectedRange === '1Y' ? 12 : 24;
      const chartDataPoints = [];
      
      for (let i = months - 1; i >= 0; i--) {
        const date = subMonths(new Date(), i);
        const monthName = format(date, 'MMM yyyy');
        // For demo, assume linear growth. In real app, would use actual historical balances
        const growthFactor = 1 + (i * 0.02); // 2% monthly growth for demo
        const netWorth = totalNetWorth * growthFactor;
        chartDataPoints.push({
          date: monthName,
          netWorth: Math.round(netWorth),
          assets: Math.round(netWorth * 1.2),
          liabilities: Math.round(netWorth * 0.2),
          timestamp: date.getTime()
        });
      }
      
      setChartData(chartDataPoints);
    } else {
      // No data available - show empty state
      setChartData([]);
    }
  }, [selectedRange, data]);

  // Calculate growth rate
  const calculateGrowthRate = () => {
    if (chartData.length < 2) return 0;
    const first = chartData[0].netWorth;
    const last = chartData[chartData.length - 1].netWorth;
    return ((last - first) / first * 100).toFixed(1);
  };

  // Find max value for scaling
  const maxNetWorth = Math.max(...chartData.map(d => d.netWorth), 1);

  // Simple area chart component
  const SimpleAreaChart = ({ data, maxValue }) => {
    if (!data || data.length === 0 || maxValue <= 0) {
      return (
        <div className="h-48 flex items-center justify-center text-gray-500">
          No data available
        </div>
      );
    }

    const points = data.map((item, index) => {
      const x = (index / (data.length - 1)) * 100;
      const y = 100 - (item.netWorth / maxValue) * 100;
      return `${x},${y}`;
    }).join(' ');

    const areaPoints = points + ` 100,100 0,100`;

    return (
      <div className="relative h-48">
        <svg className="w-full h-full">
          <defs>
            <linearGradient id="netWorthGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#10B981" stopOpacity={0.1}/>
            </linearGradient>
          </defs>
          <polyline
            fill="url(#netWorthGradient)"
            stroke="#10B981"
            strokeWidth="3"
            points={areaPoints}
          />
        </svg>
        <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-gray-600">
          {data.map((item, index) => (
            <div key={index} className="text-center">
              {item.date}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const growthRate = calculateGrowthRate();
  const isPositive = parseFloat(growthRate) >= 0;

  // Before rendering the chart, check for valid data
  if (!chartData || chartData.length < 2 || chartData.some(d => isNaN(d.netWorth))) {
    return <div className="h-48 flex items-center justify-center text-gray-500">No data available</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900">Net Worth Over Time</h3>
          <p className="text-sm text-gray-600">
            Track your financial progress
          </p>
        </div>
        
        {/* Growth Rate Display */}
        <div className="text-right">
          <div className={`text-2xl font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? '+' : ''}{growthRate}%
          </div>
          <div className="text-sm text-gray-600">
            {selectedRange} growth
          </div>
        </div>
      </div>

      {/* Time Range Selector */}
      <div className="flex justify-center mb-6">
        <div className="bg-gray-100 rounded-lg p-1">
          {['6M', '1Y', '2Y'].map((range) => (
            <button
              key={range}
              onClick={() => setSelectedRange(range)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                selectedRange === range
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="h-80 bg-gray-50 rounded-lg p-4">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Net Worth Trend</h4>
        <SimpleAreaChart data={chartData} maxValue={maxNetWorth} />
        <div className="mt-4 text-center text-sm text-gray-600">
          Your net worth has grown by {growthRate}% over the {selectedRange} period
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900">
            ${chartData[chartData.length - 1]?.netWorth.toLocaleString() || '0'}
          </div>
          <div className="text-sm text-gray-600">Current Net Worth</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">
            ${chartData[chartData.length - 1]?.assets.toLocaleString() || '0'}
          </div>
          <div className="text-sm text-gray-600">Total Assets</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-red-600">
            ${chartData[chartData.length - 1]?.liabilities.toLocaleString() || '0'}
          </div>
          <div className="text-sm text-gray-600">Total Liabilities</div>
        </div>
      </div>
    </div>
  );
};

export default NetWorthChart; 