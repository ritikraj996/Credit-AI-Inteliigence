export interface CreditScore {
  id: string;
  issuer: string;
  sector: string;
  score: number;
  rating: string;
  timestamp: number;
  features: FeatureContribution[];
  events: CreditEvent[];
  trends: TrendIndicator[];
}

export interface FeatureContribution {
  name: string;
  value: number;
  contribution: number;
  weight: number;
  category: 'financial' | 'market' | 'sentiment' | 'macro';
}

export interface CreditEvent {
  id: string;
  timestamp: number;
  source: string;
  type: 'earnings' | 'news' | 'regulatory' | 'market';
  title: string;
  sentiment: number;
  impact: number;
  entities: string[];
}

export interface TrendIndicator {
  period: 'short' | 'medium' | 'long';
  direction: 'improving' | 'stable' | 'deteriorating';
  magnitude: number;
  drivers: string[];
}

export interface DataSource {
  name: string;
  status: 'active' | 'warning' | 'error';
  lastUpdate: number;
  recordsProcessed: number;
  latency: number;
}

export interface Alert {
  id: string;
  issuer: string;
  type: 'score_change' | 'new_event' | 'trend_reversal';
  severity: 'low' | 'medium' | 'high';
  message: string;
  timestamp: number;
  acknowledged: boolean;
}