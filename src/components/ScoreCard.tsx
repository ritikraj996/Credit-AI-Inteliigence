import React from 'react';
import { CreditScore } from '../types';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface ScoreCardProps {
  score: CreditScore;
  isSelected?: boolean;
  onClick?: () => void;
}

const ScoreCard: React.FC<ScoreCardProps> = ({ score, isSelected, onClick }) => {
  const getScoreColor = (scoreValue: number): string => {
    if (scoreValue >= 700) return 'text-green-600';
    if (scoreValue >= 600) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getRatingColor = (rating: string): string => {
    if (['AAA', 'AA', 'A'].includes(rating)) return 'bg-green-100 text-green-800';
    if (['BBB', 'BB'].includes(rating)) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'improving':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'deteriorating':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  const shortTerm = score.trends.find(t => t.period === 'short');

  return (
    <div
      className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
        isSelected
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-200 hover:border-gray-300 bg-white'
      }`}
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className="font-medium text-gray-900">{score.issuer}</h3>
          <p className="text-sm text-gray-500">{score.sector}</p>
        </div>
        <div className="text-right">
          <p className={`text-xl font-bold ${getScoreColor(score.score)}`}>
            {score.score}
          </p>
          <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${getRatingColor(score.rating)}`}>
            {score.rating}
          </span>
        </div>
      </div>

      <div className="flex justify-between items-center text-xs text-gray-500">
        <span>Updated {new Date(score.timestamp).toLocaleTimeString()}</span>
        {shortTerm && (
          <div className="flex items-center">
            {getTrendIcon(shortTerm.direction)}
            <span className="ml-1">{shortTerm.direction}</span>
          </div>
        )}
      </div>

      {score.events.length > 0 && (
        <div className="mt-2 pt-2 border-t border-gray-200">
          <p className="text-xs text-gray-600">
            {score.events.length} recent event{score.events.length > 1 ? 's' : ''}
          </p>
        </div>
      )}
    </div>
  );
};

export default ScoreCard;