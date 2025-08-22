import React from 'react';
import { FeatureContribution } from '../types';
import { BarChart3 } from 'lucide-react';

interface FeatureAnalysisProps {
  features: FeatureContribution[];
}

const FeatureAnalysis: React.FC<FeatureAnalysisProps> = ({ features }) => {
  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'financial':
        return 'bg-blue-500';
      case 'market':
        return 'bg-purple-500';
      case 'sentiment':
        return 'bg-green-500';
      case 'macro':
        return 'bg-orange-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getCategoryBgColor = (category: string) => {
    switch (category) {
      case 'financial':
        return 'bg-blue-50';
      case 'market':
        return 'bg-purple-50';
      case 'sentiment':
        return 'bg-green-50';
      case 'macro':
        return 'bg-orange-50';
      default:
        return 'bg-gray-50';
    }
  };

  const maxContribution = Math.max(...features.map(f => Math.abs(f.contribution)));

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center mb-4">
        <BarChart3 className="h-5 w-5 text-gray-600 mr-2" />
        <h2 className="text-lg font-medium text-gray-900">Feature Importance</h2>
      </div>

      <div className="space-y-3">
        {features.slice(0, 8).map((feature, index) => {
          const contributionPercent = Math.abs(feature.contribution) / maxContribution * 100;
          const isPositive = feature.contribution > 0;

          return (
            <div key={index} className={`p-3 rounded-lg ${getCategoryBgColor(feature.category)}`}>
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center">
                  <div className={`w-3 h-3 rounded-full ${getCategoryColor(feature.category)} mr-2`}></div>
                  <span className="text-sm font-medium text-gray-900">{feature.name}</span>
                </div>
                <span className={`text-sm font-semibold ${
                  isPositive ? 'text-green-600' : 'text-red-600'
                }`}>
                  {isPositive ? '+' : ''}{feature.contribution.toFixed(1)}
                </span>
              </div>

              <div className="flex items-center mb-1">
                <div className="flex-1 bg-gray-200 rounded-full h-2 mr-3">
                  <div
                    className={`h-2 rounded-full ${
                      isPositive ? 'bg-green-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${contributionPercent}%` }}
                  />
                </div>
                <span className="text-xs text-gray-500 w-12 text-right">
                  {contributionPercent.toFixed(0)}%
                </span>
              </div>

              <div className="flex justify-between text-xs text-gray-500">
                <span>Value: {feature.value.toFixed(3)}</span>
                <span>Weight: {(feature.weight * 100).toFixed(1)}%</span>
                <span className="capitalize">{feature.category}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Positive Factors</p>
            <p className="font-semibold text-green-600">
              {features.filter(f => f.contribution > 0).length}
            </p>
          </div>
          <div>
            <p className="text-gray-500">Negative Factors</p>
            <p className="font-semibold text-red-600">
              {features.filter(f => f.contribution < 0).length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeatureAnalysis;