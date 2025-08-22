import { CreditScore, FeatureContribution, TrendIndicator, CreditEvent } from '../types';
import DataIngestionService from './DataIngestionService';

class CreditScoringEngine {
  private featureWeights = {
    revenue: 0.15,
    ebitda: 0.20,
    totalDebt: -0.15,
    cashFlow: 0.18,
    marketCap: 0.10,
    pe_ratio: -0.05,
    debt_to_equity: -0.12,
    current_ratio: 0.08,
    roa: 0.11,
    sentiment: 0.10,
    market_volatility: -0.08,
    sector_performance: 0.08
  };

  private issuers = [
    { name: 'Apple Inc', sector: 'Technology' },
    { name: 'Microsoft Corp', sector: 'Technology' },
    { name: 'Amazon.com Inc', sector: 'Consumer Discretionary' },
    { name: 'Tesla Inc', sector: 'Consumer Discretionary' },
    { name: 'JPMorgan Chase', sector: 'Financials' },
    { name: 'Johnson & Johnson', sector: 'Healthcare' },
    { name: 'Exxon Mobil', sector: 'Energy' },
    { name: 'Walmart Inc', sector: 'Consumer Staples' }
  ];

  private historicalScores: Map<string, number[]> = new Map();

  constructor() {
    // Initialize historical data
    this.issuers.forEach(issuer => {
      const scores = [];
      let baseScore = 650 + Math.random() * 200;
      for (let i = 0; i < 100; i++) {
        baseScore += (Math.random() - 0.5) * 10;
        baseScore = Math.max(300, Math.min(850, baseScore));
        scores.push(baseScore);
      }
      this.historicalScores.set(issuer.name, scores);
    });
  }

  async calculateCreditScore(issuer: string): Promise<CreditScore> {
    const financialData = await DataIngestionService.ingestFinancialData(issuer);
    const events = await DataIngestionService.ingestNewsData(issuer);
    
    // Calculate feature contributions
    const features: FeatureContribution[] = [];
    let totalScore = 500; // Base score

    // Process financial features
    Object.entries(financialData).forEach(([key, value]) => {
      if (key in this.featureWeights) {
        const weight = this.featureWeights[key as keyof typeof this.featureWeights];
        const normalizedValue = this.normalizeFeature(key, value);
        const contribution = weight * normalizedValue * 100;
        
        features.push({
          name: this.getFeatureDisplayName(key),
          value: normalizedValue,
          contribution,
          weight,
          category: this.getFeatureCategory(key)
        });
        
        totalScore += contribution;
      }
    });

    // Add sentiment feature
    const avgSentiment = events.reduce((sum, event) => sum + event.sentiment, 0) / events.length || 0;
    const sentimentContribution = this.featureWeights.sentiment * avgSentiment * 100;
    features.push({
      name: 'Market Sentiment',
      value: avgSentiment,
      contribution: sentimentContribution,
      weight: this.featureWeights.sentiment,
      category: 'sentiment'
    });
    totalScore += sentimentContribution;

    // Add market factors
    const marketVolatility = Math.random() * 0.5; // 0-0.5
    const sectorPerformance = (Math.random() - 0.5) * 2; // -1 to 1
    
    features.push({
      name: 'Market Volatility',
      value: marketVolatility,
      contribution: this.featureWeights.market_volatility * marketVolatility * 100,
      weight: this.featureWeights.market_volatility,
      category: 'market'
    });

    features.push({
      name: 'Sector Performance',
      value: sectorPerformance,
      contribution: this.featureWeights.sector_performance * sectorPerformance * 100,
      weight: this.featureWeights.sector_performance,
      category: 'market'
    });

    totalScore += this.featureWeights.market_volatility * marketVolatility * 100;
    totalScore += this.featureWeights.sector_performance * sectorPerformance * 100;

    // Normalize final score to 300-850 range
    const finalScore = Math.max(300, Math.min(850, totalScore));
    
    // Update historical scores
    const history = this.historicalScores.get(issuer) || [];
    history.push(finalScore);
    if (history.length > 100) history.shift();
    this.historicalScores.set(issuer, history);

    // Calculate trends
    const trends = this.calculateTrends(history);

    const issuerData = this.issuers.find(i => i.name === issuer) || { name: issuer, sector: 'Unknown' };

    return {
      id: `score_${issuer}_${Date.now()}`,
      issuer: issuerData.name,
      sector: issuerData.sector,
      score: Math.round(finalScore),
      rating: this.scoreToRating(finalScore),
      timestamp: Date.now(),
      features: features.sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution)),
      events,
      trends
    };
  }

  async getAllCreditScores(): Promise<CreditScore[]> {
    const scores = await Promise.all(
      this.issuers.map(issuer => this.calculateCreditScore(issuer.name))
    );
    return scores;
  }

  getHistoricalScores(issuer: string): number[] {
    return this.historicalScores.get(issuer) || [];
  }

  private normalizeFeature(key: string, value: number): number {
    // Simple normalization - in production this would be more sophisticated
    switch (key) {
      case 'revenue': return Math.min(1, value / 10000);
      case 'ebitda': return Math.min(1, value / 2000);
      case 'totalDebt': return Math.max(0, 1 - value / 5000);
      case 'cashFlow': return Math.min(1, value / 1000);
      case 'marketCap': return Math.min(1, value / 15000);
      case 'pe_ratio': return Math.max(0, 1 - value / 30);
      case 'debt_to_equity': return Math.max(0, 1 - value);
      case 'current_ratio': return Math.min(1, value / 2);
      case 'roa': return Math.min(1, value / 0.2);
      default: return value;
    }
  }

  private getFeatureDisplayName(key: string): string {
    const names: Record<string, string> = {
      revenue: 'Revenue',
      ebitda: 'EBITDA',
      totalDebt: 'Total Debt',
      cashFlow: 'Operating Cash Flow',
      marketCap: 'Market Capitalization',
      pe_ratio: 'P/E Ratio',
      debt_to_equity: 'Debt-to-Equity',
      current_ratio: 'Current Ratio',
      roa: 'Return on Assets'
    };
    return names[key] || key;
  }

  private getFeatureCategory(key: string): 'financial' | 'market' | 'sentiment' | 'macro' {
    const financial = ['revenue', 'ebitda', 'totalDebt', 'cashFlow', 'debt_to_equity', 'current_ratio', 'roa'];
    const market = ['marketCap', 'pe_ratio'];
    
    if (financial.includes(key)) return 'financial';
    if (market.includes(key)) return 'market';
    return 'macro';
  }

  private scoreToRating(score: number): string {
    if (score >= 750) return 'AAA';
    if (score >= 700) return 'AA';
    if (score >= 650) return 'A';
    if (score >= 600) return 'BBB';
    if (score >= 550) return 'BB';
    if (score >= 500) return 'B';
    if (score >= 450) return 'CCC';
    return 'D';
  }

  private calculateTrends(scores: number[]): TrendIndicator[] {
    if (scores.length < 10) return [];

    const trends: TrendIndicator[] = [];
    
    // Short-term trend (last 10 points)
    const shortTerm = scores.slice(-10);
    const shortTermSlope = this.calculateSlope(shortTerm);
    trends.push({
      period: 'short',
      direction: shortTermSlope > 2 ? 'improving' : shortTermSlope < -2 ? 'deteriorating' : 'stable',
      magnitude: Math.abs(shortTermSlope),
      drivers: this.identifyTrendDrivers(shortTermSlope)
    });

    // Medium-term trend (last 30 points)
    if (scores.length >= 30) {
      const mediumTerm = scores.slice(-30);
      const mediumTermSlope = this.calculateSlope(mediumTerm);
      trends.push({
        period: 'medium',
        direction: mediumTermSlope > 1 ? 'improving' : mediumTermSlope < -1 ? 'deteriorating' : 'stable',
        magnitude: Math.abs(mediumTermSlope),
        drivers: this.identifyTrendDrivers(mediumTermSlope)
      });
    }

    // Long-term trend (all available points)
    const longTermSlope = this.calculateSlope(scores);
    trends.push({
      period: 'long',
      direction: longTermSlope > 0.5 ? 'improving' : longTermSlope < -0.5 ? 'deteriorating' : 'stable',
      magnitude: Math.abs(longTermSlope),
      drivers: this.identifyTrendDrivers(longTermSlope)
    });

    return trends;
  }

  private calculateSlope(values: number[]): number {
    const n = values.length;
    const x = Array.from({ length: n }, (_, i) => i);
    const xMean = x.reduce((a, b) => a + b) / n;
    const yMean = values.reduce((a, b) => a + b) / n;
    
    const numerator = x.reduce((sum, xi, i) => sum + (xi - xMean) * (values[i] - yMean), 0);
    const denominator = x.reduce((sum, xi) => sum + Math.pow(xi - xMean, 2), 0);
    
    return denominator === 0 ? 0 : numerator / denominator;
  }

  private identifyTrendDrivers(slope: number): string[] {
    const drivers = [];
    if (Math.abs(slope) > 3) {
      drivers.push('Market volatility');
    }
    if (Math.abs(slope) > 2) {
      drivers.push('Financial performance');
    }
    if (Math.abs(slope) > 1) {
      drivers.push('Sector trends');
    }
    return drivers.length > 0 ? drivers : ['Market conditions'];
  }
}

export default new CreditScoringEngine();