import { Alert, CreditScore } from '../types';

class AlertService {
  private alerts: Alert[] = [];
  private previousScores: Map<string, number> = new Map();

  checkForAlerts(newScores: CreditScore[]): Alert[] {
    const newAlerts: Alert[] = [];

    newScores.forEach(score => {
      const previousScore = this.previousScores.get(score.issuer);
      
      if (previousScore !== undefined) {
        const scoreDelta = score.score - previousScore;
        
        // Score change alerts
        if (Math.abs(scoreDelta) >= 20) {
          newAlerts.push({
            id: `alert_${Date.now()}_${score.issuer}`,
            issuer: score.issuer,
            type: 'score_change',
            severity: Math.abs(scoreDelta) >= 50 ? 'high' : 'medium',
            message: `Credit score ${scoreDelta > 0 ? 'increased' : 'decreased'} by ${Math.abs(scoreDelta)} points`,
            timestamp: Date.now(),
            acknowledged: false
          });
        }
      }

      // Event-based alerts
      const recentEvents = score.events.filter(event => 
        Date.now() - event.timestamp < 3600000 && // Last hour
        Math.abs(event.sentiment) > 0.5
      );

      recentEvents.forEach(event => {
        newAlerts.push({
          id: `alert_${Date.now()}_${event.id}`,
          issuer: score.issuer,
          type: 'new_event',
          severity: Math.abs(event.impact) > 5 ? 'high' : 'low',
          message: `New ${event.type} event: ${event.title}`,
          timestamp: Date.now(),
          acknowledged: false
        });
      });

      // Trend reversal alerts
      const shortTrend = score.trends.find(t => t.period === 'short');
      const mediumTrend = score.trends.find(t => t.period === 'medium');
      
      if (shortTrend && mediumTrend && 
          shortTrend.direction !== mediumTrend.direction &&
          shortTrend.magnitude > 2) {
        newAlerts.push({
          id: `alert_${Date.now()}_trend_${score.issuer}`,
          issuer: score.issuer,
          type: 'trend_reversal',
          severity: 'medium',
          message: `Trend reversal detected: ${shortTrend.direction} short-term vs ${mediumTrend.direction} medium-term`,
          timestamp: Date.now(),
          acknowledged: false
        });
      }

      this.previousScores.set(score.issuer, score.score);
    });

    this.alerts = [...this.alerts, ...newAlerts];
    return newAlerts;
  }

  getAlerts(): Alert[] {
    return this.alerts.sort((a, b) => b.timestamp - a.timestamp);
  }

  acknowledgeAlert(alertId: string): void {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.acknowledged = true;
    }
  }

  clearOldAlerts(): void {
    const oneDayAgo = Date.now() - 86400000;
    this.alerts = this.alerts.filter(alert => alert.timestamp > oneDayAgo);
  }
}

export default new AlertService();