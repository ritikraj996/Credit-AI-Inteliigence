import React, { useState, useEffect } from 'react';
import { CreditScore, DataSource, Alert } from '../types';
import CreditScoringEngine from '../services/CreditScoringEngine';
import DataIngestionService from '../services/DataIngestionService';
import AlertService from '../services/AlertService';
import ExplainabilityEngine from '../services/ExplainabilityEngine';
import ScoreCard from './ScoreCard';
import DataSourceStatus from './DataSourceStatus';
import AlertPanel from './AlertPanel';
import ScoreChart from './ScoreChart';
import FeatureAnalysis from './FeatureAnalysis';
import { BarChart3, TrendingUp, AlertTriangle, Database, RefreshCw as Refresh } from 'lucide-react';

const Dashboard: React.FC = () => {
  const [creditScores, setCreditScores] = useState<CreditScore[]>([]);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedIssuer, setSelectedIssuer] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [scores, sources] = await Promise.all([
        CreditScoringEngine.getAllCreditScores(),
        DataIngestionService.getDataSources()
      ]);

      setCreditScores(scores);
      setDataSources(sources);
      
      const newAlerts = AlertService.checkForAlerts(scores);
      setAlerts(AlertService.getAlerts());
      
      if (!selectedIssuer && scores.length > 0) {
        setSelectedIssuer(scores[0].issuer);
      }
      
      setLastUpdate(new Date());
      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setLoading(false);
    }
  };

  const selectedScore = creditScores.find(s => s.issuer === selectedIssuer);
  const explanation = selectedScore ? ExplainabilityEngine.generateExplanation(selectedScore) : null;
  
  const getScoreColor = (score: number): string => {
    if (score >= 700) return 'text-green-600';
    if (score >= 600) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getRatingColor = (rating: string): string => {
    if (['AAA', 'AA', 'A'].includes(rating)) return 'bg-green-100 text-green-800';
    if (['BBB', 'BB'].includes(rating)) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading credit intelligence platform...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <BarChart3 className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-xl font-semibold text-gray-900">Credit Intelligence Platform</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-500">
                Last updated: {lastUpdate.toLocaleTimeString()}
              </div>
              <button
                onClick={loadData}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <Refresh className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-green-500" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Avg Credit Score</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {Math.round(creditScores.reduce((sum, s) => sum + s.score, 0) / creditScores.length)}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <Database className="h-8 w-8 text-blue-500" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Active Sources</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {dataSources.filter(s => s.status === 'active').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <AlertTriangle className="h-8 w-8 text-yellow-500" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Active Alerts</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {alerts.filter(a => !a.acknowledged).length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <BarChart3 className="h-8 w-8 text-purple-500" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Investment Grade</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {creditScores.filter(s => s.score >= 600).length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Score Cards */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Credit Scores</h2>
              <div className="space-y-4">
                {creditScores.map((score) => (
                  <div
                    key={score.issuer}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedIssuer === score.issuer
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedIssuer(score.issuer)}
                  >
                    <div className="flex justify-between items-start">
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
                  </div>
                ))}
              </div>
            </div>

            <DataSourceStatus sources={dataSources} />
          </div>

          {/* Middle Column - Charts and Analysis */}
          <div className="lg:col-span-1">
            {selectedScore && (
              <>
                <ScoreChart 
                  issuer={selectedScore.issuer}
                  historicalScores={CreditScoringEngine.getHistoricalScores(selectedScore.issuer)}
                />
                <FeatureAnalysis features={selectedScore.features} />
              </>
            )}
          </div>

          {/* Right Column - Explanation and Alerts */}
          <div className="lg:col-span-1">
            {explanation && (
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Explainability Analysis</h2>
                
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Executive Summary</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{explanation.summary}</p>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Key Factors</h3>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {explanation.keyFactors.map((factor, index) => (
                        <li key={index} className="flex items-start">
                          <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                          {factor}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Risk Factors</h3>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {explanation.riskFactors.map((risk, index) => (
                        <li key={index} className="flex items-start">
                          <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                          {risk}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Mathematical Breakdown</h3>
                    <div className="bg-gray-50 rounded p-3">
                      <code className="text-xs text-gray-700 whitespace-pre-line">
                        {explanation.mathematicalBreakdown.join('\n')}
                      </code>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <AlertPanel 
              alerts={alerts} 
              onAcknowledge={AlertService.acknowledgeAlert.bind(AlertService)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;