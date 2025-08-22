import React from 'react';
import { Alert } from '../types';
import { AlertTriangle, Info, AlertCircle, Check } from 'lucide-react';

interface AlertPanelProps {
  alerts: Alert[];
  onAcknowledge: (alertId: string) => void;
}

const AlertPanel: React.FC<AlertPanelProps> = ({ alerts, onAcknowledge }) => {
  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'medium':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'low':
        return <Info className="h-4 w-4 text-blue-500" />;
      default:
        return <Info className="h-4 w-4 text-gray-500" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'border-red-200 bg-red-50';
      case 'medium':
        return 'border-yellow-200 bg-yellow-50';
      case 'low':
        return 'border-blue-200 bg-blue-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  const getTypeDisplay = (type: string) => {
    switch (type) {
      case 'score_change':
        return 'Score Change';
      case 'new_event':
        return 'New Event';
      case 'trend_reversal':
        return 'Trend Reversal';
      default:
        return 'Alert';
    }
  };

  const formatTime = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  const unacknowledgedAlerts = alerts.filter(alert => !alert.acknowledged);
  const acknowledgedAlerts = alerts.filter(alert => alert.acknowledged).slice(0, 5);

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-lg font-medium text-gray-900 mb-4">
        Alerts {unacknowledgedAlerts.length > 0 && (
          <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            {unacknowledgedAlerts.length}
          </span>
        )}
      </h2>

      <div className="space-y-3">
        {unacknowledgedAlerts.length === 0 && acknowledgedAlerts.length === 0 ? (
          <div className="text-center py-6">
            <Check className="mx-auto h-8 w-8 text-green-500 mb-2" />
            <p className="text-sm text-gray-500">No alerts at this time</p>
          </div>
        ) : (
          <>
            {/* Unacknowledged alerts */}
            {unacknowledgedAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`border rounded-lg p-4 ${getSeverityColor(alert.severity)}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start">
                    {getSeverityIcon(alert.severity)}
                    <div className="ml-3 flex-1">
                      <div className="flex items-center">
                        <h3 className="text-sm font-medium text-gray-900">
                          {alert.issuer}
                        </h3>
                        <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                          {getTypeDisplay(alert.type)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 mt-1">{alert.message}</p>
                      <p className="text-xs text-gray-500 mt-1">{formatTime(alert.timestamp)}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => onAcknowledge(alert.id)}
                    className="ml-2 text-xs text-gray-500 hover:text-gray-700 underline"
                  >
                    Acknowledge
                  </button>
                </div>
              </div>
            ))}

            {/* Acknowledged alerts (collapsed) */}
            {acknowledgedAlerts.length > 0 && (
              <div className="pt-3 border-t border-gray-200">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Recent (Acknowledged)</h3>
                <div className="space-y-2">
                  {acknowledgedAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="border border-gray-200 rounded p-3 bg-gray-50 opacity-60"
                    >
                      <div className="flex items-center">
                        {getSeverityIcon(alert.severity)}
                        <div className="ml-2 flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-700">{alert.issuer}</span>
                            <span className="text-xs text-gray-500">{formatTime(alert.timestamp)}</span>
                          </div>
                          <p className="text-xs text-gray-600 mt-1">{alert.message}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AlertPanel;