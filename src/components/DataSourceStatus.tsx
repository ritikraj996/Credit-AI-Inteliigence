import React from 'react';
import { DataSource } from '../types';
import { CheckCircle, AlertCircle, XCircle } from 'lucide-react';

interface DataSourceStatusProps {
  sources: DataSource[];
}

const DataSourceStatus: React.FC<DataSourceStatusProps> = ({ sources }) => {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-600';
      case 'warning':
        return 'text-yellow-600';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const formatLatency = (latency: number) => {
    if (latency < 1000) return `${Math.round(latency)}ms`;
    return `${(latency / 1000).toFixed(1)}s`;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Data Sources</h2>
      
      <div className="space-y-4">
        {sources.map((source, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center">
                {getStatusIcon(source.status)}
                <h3 className="ml-2 font-medium text-gray-900">{source.name}</h3>
              </div>
              <span className={`text-sm font-medium ${getStatusColor(source.status)}`}>
                {source.status.toUpperCase()}
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
              <div>
                <p className="text-xs text-gray-500">Last Update</p>
                <p>{new Date(source.lastUpdate).toLocaleTimeString()}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Records Processed</p>
                <p>{source.recordsProcessed.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Latency</p>
                <p>{formatLatency(source.latency)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Status</p>
                <p className={getStatusColor(source.status)}>
                  {source.status === 'active' ? 'Operational' : 
                   source.status === 'warning' ? 'Degraded' : 'Offline'}
                </p>
              </div>
            </div>

            {/* Status indicator bar */}
            <div className="mt-3">
              <div className="w-full bg-gray-200 rounded-full h-1">
                <div 
                  className={`h-1 rounded-full transition-all duration-300 ${
                    source.status === 'active' ? 'bg-green-500' :
                    source.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ 
                    width: source.status === 'active' ? '100%' : 
                           source.status === 'warning' ? '60%' : '20%' 
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DataSourceStatus;