import { CreditScore, FeatureContribution, TrendIndicator } from '../types';

class ExplainabilityEngine {
  generateExplanation(creditScore: CreditScore): {
    summary: string;
    keyFactors: string[];
    riskFactors: string[];
    opportunities: string[];
    mathematicalBreakdown: string[];
  } {
    const { score, features, trends, events } = creditScore;
    
    // Generate summary
    const ratingDescription = this.getRatingDescription(creditScore.rating);
    const trendDescription = this.getTrendDescription(trends);
    const summary = `${creditScore.issuer} has a credit score of ${score} (${creditScore.rating} rating), indicating ${ratingDescription}. ${trendDescription}`;

    // Identify key factors
    const topPositive = features
      .filter(f => f.contribution > 0)
      .sort((a, b) => b.contribution - a.contribution)
      .slice(0, 3);
    
    const topNegative = features
      .filter(f => f.contribution < 0)
      .sort((a, b) => a.contribution - b.contribution)
      .slice(0, 3);

    const keyFactors = [
      ...topPositive.map(f => `${f.name} contributes positively (+${f.contribution.toFixed(1)} points)`),
      ...topNegative.map(f => `${f.name} contributes negatively (${f.contribution.toFixed(1)} points)`)
    ];

    // Risk factors
    const riskFactors = this.identifyRiskFactors(features, events);
    
    // Opportunities
    const opportunities = this.identifyOpportunities(features, trends);

    // Mathematical breakdown
    const mathematicalBreakdown = this.generateMathematicalBreakdown(features, score);

    return {
      summary,
      keyFactors,
      riskFactors,
      opportunities,
      mathematicalBreakdown
    };
  }

  private getRatingDescription(rating: string): string {
    const descriptions: Record<string, string> = {
      'AAA': 'exceptional credit quality with minimal default risk',
      'AA': 'very strong credit quality with low default risk',
      'A': 'strong credit quality with moderate default risk',
      'BBB': 'adequate credit quality with acceptable default risk',
      'BB': 'speculative credit quality with elevated default risk',
      'B': 'highly speculative with significant default risk',
      'CCC': 'substantial credit risk with high probability of default',
      'D': 'payment default or bankruptcy'
    };
    return descriptions[rating] || 'unknown credit quality';
  }

  private getTrendDescription(trends: TrendIndicator[]): string {
    const shortTrend = trends.find(t => t.period === 'short');
    const longTrend = trends.find(t => t.period === 'long');

    if (!shortTrend || !longTrend) return 'Trend analysis unavailable.';

    const shortDesc = shortTrend.direction === 'improving' ? 'improving' : 
                     shortTrend.direction === 'deteriorating' ? 'weakening' : 'stable';
    
    const longDesc = longTrend.direction === 'improving' ? 'positive' : 
                    longTrend.direction === 'deteriorating' ? 'negative' : 'neutral';

    return `Recent trends show ${shortDesc} short-term performance with ${longDesc} long-term trajectory.`;
  }

  private identifyRiskFactors(features: FeatureContribution[], events: any[]): string[] {
    const risks: string[] = [];

    // Check for negative financial indicators
    const highDebt = features.find(f => f.name.includes('Debt') && f.contribution < -10);
    if (highDebt) {
      risks.push(`High debt levels are impacting creditworthiness (${highDebt.contribution.toFixed(1)} point impact)`);
    }

    const lowCashFlow = features.find(f => f.name.includes('Cash Flow') && f.contribution < -5);
    if (lowCashFlow) {
      risks.push('Operating cash flow concerns may affect liquidity');
    }

    const negativeEvents = events.filter(e => e.sentiment < -0.3);
    if (negativeEvents.length > 0) {
      risks.push(`Recent negative news events may impact market confidence`);
    }

    // Market risks
    const marketVol = features.find(f => f.name === 'Market Volatility');
    if (marketVol && marketVol.value > 0.3) {
      risks.push('Elevated market volatility may affect stock price stability');
    }

    return risks.length > 0 ? risks : ['No significant risk factors identified'];
  }

  private identifyOpportunities(features: FeatureContribution[], trends: TrendIndicator[]): string[] {
    const opportunities: string[] = [];

    // Strong financial indicators
    const strongRevenue = features.find(f => f.name === 'Revenue' && f.contribution > 10);
    if (strongRevenue) {
      opportunities.push('Strong revenue performance indicates growth potential');
    }

    const strongCashFlow = features.find(f => f.name.includes('Cash Flow') && f.contribution > 8);
    if (strongCashFlow) {
      opportunities.push('Robust cash flow generation supports financial flexibility');
    }

    // Positive trends
    const improvingTrend = trends.find(t => t.direction === 'improving' && t.magnitude > 2);
    if (improvingTrend) {
      opportunities.push(`${improvingTrend.period === 'short' ? 'Recent' : 'Long-term'} performance improvements suggest positive momentum`);
    }

    // Market position
    const marketCap = features.find(f => f.name === 'Market Capitalization');
    if (marketCap && marketCap.value > 0.7) {
      opportunities.push('Large market capitalization provides stability and access to capital markets');
    }

    return opportunities.length > 0 ? opportunities : ['Limited improvement opportunities identified'];
  }

  private generateMathematicalBreakdown(features: FeatureContribution[], finalScore: number): string[] {
    const breakdown: string[] = [];
    
    breakdown.push('Credit Score Calculation:');
    breakdown.push('Base Score: 500');
    
    let runningTotal = 500;
    features.forEach(feature => {
      const contribution = feature.contribution;
      runningTotal += contribution;
      const sign = contribution >= 0 ? '+' : '';
      breakdown.push(`${feature.name}: ${sign}${contribution.toFixed(1)} (weight: ${feature.weight.toFixed(2)}, value: ${feature.value.toFixed(2)})`);
    });

    breakdown.push(`Raw Total: ${runningTotal.toFixed(1)}`);
    breakdown.push(`Final Score (normalized): ${finalScore}`);
    
    // Feature importance
    breakdown.push('');
    breakdown.push('Feature Importance Ranking:');
    const sortedByImportance = features
      .sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution))
      .slice(0, 5);
    
    sortedByImportance.forEach((feature, index) => {
      breakdown.push(`${index + 1}. ${feature.name}: ${Math.abs(feature.contribution).toFixed(1)} point impact`);
    });

    return breakdown;
  }
}

export default new ExplainabilityEngine();