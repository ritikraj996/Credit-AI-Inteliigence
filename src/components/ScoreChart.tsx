import React, { useEffect, useRef } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface ScoreChartProps {
  issuer: string;
  historicalScores: number[];
}

const ScoreChart: React.FC<ScoreChartProps> = ({ issuer, historicalScores }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    drawChart();
  }, [historicalScores]);

  const drawChart = () => {
    const canvas = canvasRef.current;
    if (!canvas || historicalScores.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);

    // Chart styling
    const padding = 40;
    const chartWidth = width - 2 * padding;
    const chartHeight = height - 2 * padding;

    // Calculate scale
    const minScore = Math.min(...historicalScores, 300);
    const maxScore = Math.max(...historicalScores, 850);
    const scoreRange = maxScore - minScore;

    // Draw grid lines
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;

    // Horizontal grid lines
    for (let i = 0; i <= 5; i++) {
      const y = padding + (chartHeight * i) / 5;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(padding + chartWidth, y);
      ctx.stroke();

      // Score labels
      const score = maxScore - (scoreRange * i) / 5;
      ctx.fillStyle = '#6b7280';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(Math.round(score).toString(), padding - 10, y + 4);
    }

    // Vertical grid lines
    const timePoints = Math.min(historicalScores.length, 10);
    for (let i = 0; i <= timePoints; i++) {
      const x = padding + (chartWidth * i) / timePoints;
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, padding + chartHeight);
      ctx.stroke();
    }

    // Draw score line
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.beginPath();

    historicalScores.forEach((score, index) => {
      const x = padding + (chartWidth * index) / (historicalScores.length - 1);
      const y = padding + chartHeight - ((score - minScore) / scoreRange) * chartHeight;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    // Draw points
    ctx.fillStyle = '#3b82f6';
    historicalScores.forEach((score, index) => {
      const x = padding + (chartWidth * index) / (historicalScores.length - 1);
      const y = padding + chartHeight - ((score - minScore) / scoreRange) * chartHeight;

      ctx.beginPath();
      ctx.arc(x, y, 3, 0, 2 * Math.PI);
      ctx.fill();
    });

    // Highlight current score
    if (historicalScores.length > 0) {
      const currentScore = historicalScores[historicalScores.length - 1];
      const x = padding + chartWidth;
      const y = padding + chartHeight - ((currentScore - minScore) / scoreRange) * chartHeight;

      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, 2 * Math.PI);
      ctx.fill();

      // Current score label
      ctx.fillStyle = '#1f2937';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(currentScore.toString(), x + 10, y + 5);
    }
  };

  const calculateTrend = () => {
    if (historicalScores.length < 2) return { direction: 'stable', change: 0 };
    
    const recent = historicalScores.slice(-5);
    const older = historicalScores.slice(-10, -5);
    
    const recentAvg = recent.reduce((sum, score) => sum + score, 0) / recent.length;
    const olderAvg = older.reduce((sum, score) => sum + score, 0) / older.length || recentAvg;
    
    const change = recentAvg - olderAvg;
    
    return {
      direction: change > 5 ? 'improving' : change < -5 ? 'deteriorating' : 'stable',
      change: Math.abs(change)
    };
  };

  const trend = calculateTrend();

  const getTrendIcon = () => {
    switch (trend.direction) {
      case 'improving':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'deteriorating':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  const getTrendColor = () => {
    switch (trend.direction) {
      case 'improving':
        return 'text-green-600';
      case 'deteriorating':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-medium text-gray-900">Score Trend - {issuer}</h2>
        <div className="flex items-center">
          {getTrendIcon()}
          <span className={`ml-1 text-sm ${getTrendColor()}`}>
            {trend.direction} {trend.change > 0 && `(±${trend.change.toFixed(1)})`}
          </span>
        </div>
      </div>
      
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={400}
          height={200}
          className="w-full h-48"
        />
        
        {historicalScores.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-gray-500">No historical data available</p>
          </div>
        )}
      </div>

      <div className="flex justify-between text-xs text-gray-500 mt-2">
        <span>Historical</span>
        <span>Current</span>
      </div>
    </div>
  );
};

export default ScoreChart;