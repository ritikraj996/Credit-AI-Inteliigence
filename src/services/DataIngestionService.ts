import { CreditScore, CreditEvent, DataSource } from '../types';

class DataIngestionService {
  private dataSources: DataSource[] = [
    {
      name: 'Yahoo Finance API',
      status: 'active',
      lastUpdate: Date.now(),
      recordsProcessed: 15420,
      latency: 45
    },
    {
      name: 'Alpha Vantage',
      status: 'active',
      lastUpdate: Date.now() - 2000,
      recordsProcessed: 8930,
      latency: 120
    },
    {
      name: 'Financial News Feed',
      status: 'warning',
      lastUpdate: Date.now() - 30000,
      recordsProcessed: 2340,
      latency: 300
    },
    {
      name: 'SEC EDGAR',
      status: 'active',
      lastUpdate: Date.now() - 5000,
      recordsProcessed: 567,
      latency: 1500
    }
  ];

  private eventTypes = ['earnings', 'news', 'regulatory', 'market'] as const;
  private newsTypes = [
    'Quarterly earnings beat expectations',
    'Credit facility expanded',
    'New strategic partnership announced',
    'Regulatory compliance update',
    'Market volatility impact',
    'Management guidance revised',
    'Debt refinancing completed',
    'ESG rating improvement'
  ];

  async getDataSources(): Promise<DataSource[]> {
    // Simulate real-time status updates
    return this.dataSources.map(source => ({
      ...source,
      lastUpdate: source.lastUpdate + Math.random() * 10000,
      recordsProcessed: source.recordsProcessed + Math.floor(Math.random() * 10),
      latency: source.latency + (Math.random() - 0.5) * 20,
      status: Math.random() > 0.95 ? 'warning' : 'active'
    }));
  }

  async ingestFinancialData(issuer: string): Promise<any> {
    // Simulate API calls to financial data sources
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return {
      revenue: 5000 + Math.random() * 2000,
      ebitda: 800 + Math.random() * 400,
      totalDebt: 2000 + Math.random() * 1000,
      cashFlow: 600 + Math.random() * 300,
      marketCap: 8000 + Math.random() * 4000,
      pe_ratio: 15 + Math.random() * 10,
      debt_to_equity: 0.3 + Math.random() * 0.4,
      current_ratio: 1.2 + Math.random() * 0.8,
      roa: 0.05 + Math.random() * 0.1
    };
  }

  async ingestNewsData(issuer: string): Promise<CreditEvent[]> {
    const eventCount = Math.floor(Math.random() * 3) + 1;
    const events: CreditEvent[] = [];

    for (let i = 0; i < eventCount; i++) {
      const newsType = this.newsTypes[Math.floor(Math.random() * this.newsTypes.length)];
      const sentiment = Math.random() * 2 - 1; // -1 to 1
      
      events.push({
        id: `event_${Date.now()}_${i}`,
        timestamp: Date.now() - Math.random() * 86400000, // Last 24 hours
        source: 'Financial News Feed',
        type: this.eventTypes[Math.floor(Math.random() * this.eventTypes.length)],
        title: `${issuer}: ${newsType}`,
        sentiment,
        impact: Math.abs(sentiment) * Math.random() * 10,
        entities: [issuer]
      });
    }

    return events;
  }

  async processUnstructuredData(text: string): Promise<{
    entities: string[];
    sentiment: number;
    events: string[];
  }> {
    // Simulate NLP processing
    await new Promise(resolve => setTimeout(resolve, 50));

    // Simple entity extraction simulation
    const entities = text.match(/\b[A-Z][a-z]+ (?:Inc|Corp|LLC|Ltd)\b/g) || [];
    
    // Sentiment analysis simulation
    const positiveWords = ['beat', 'exceed', 'strong', 'growth', 'improved', 'expansion'];
    const negativeWords = ['miss', 'decline', 'weak', 'loss', 'reduced', 'concern'];
    
    let sentiment = 0;
    positiveWords.forEach(word => {
      if (text.toLowerCase().includes(word)) sentiment += 0.2;
    });
    negativeWords.forEach(word => {
      if (text.toLowerCase().includes(word)) sentiment -= 0.2;
    });

    return {
      entities: [...new Set(entities)],
      sentiment: Math.max(-1, Math.min(1, sentiment)),
      events: ['financial_update', 'market_movement', 'regulatory_news']
    };
  }
}

export default new DataIngestionService();