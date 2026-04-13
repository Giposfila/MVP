import { useState, useEffect } from 'react';
import HomeScreen from './screens/HomeScreen';
import ProcessingScreen from './screens/ProcessingScreen';
import ReportScreen from './screens/ReportScreen';
import DiffScreen from './screens/DiffScreen';
import HistoryScreen from './screens/HistoryScreen';
import ExportModal from './screens/ExportModal';
import { listClaims } from './api/client';
import type { Screen, Claim } from './types';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [currentClaimId, setCurrentClaimId] = useState<string | null>(null);
  const [showExport, setShowExport] = useState(false);
  const [trendingClaims, setTrendingClaims] = useState<Claim[]>([]);

  useEffect(() => {
    refreshTrending();
  }, []);

  const refreshTrending = async () => {
    try {
      const data = await listClaims(1, 10);
      setTrendingClaims(data.items.map(item => ({
        ...item,
        sources: [],
        score: item.score_value ? {
          id: '',
          score_value: item.score_value,
          confidence_level: 'Medium' as const,
          calculated_at: item.created_at
        } : undefined
      })) as Claim[]);
    } catch {
      console.log('API not available');
    }
  };

  const navigate = (newScreen: Screen, claimId?: string) => {
    setScreen(newScreen);
    if (claimId) {
      setCurrentClaimId(claimId);
    }
    if (newScreen === 'export') {
      setShowExport(true);
    } else {
      setShowExport(false);
    }
  };

  const goHome = () => {
    setScreen('home');
    setCurrentClaimId(null);
    setShowExport(false);
  };

  return (
    <div className="wf-container">
      {screen === 'home' && (
        <HomeScreen
          onNavigate={navigate}
          trendingClaims={trendingClaims}
          onRefreshTrending={refreshTrending}
        />
      )}
      {screen === 'processing' && (
        <ProcessingScreen onCancel={goHome} />
      )}
      {screen === 'report' && currentClaimId && (
        <ReportScreen claimId={currentClaimId} onNavigate={navigate} />
      )}
      {screen === 'diff' && currentClaimId && (
        <DiffScreen claimId={currentClaimId} onNavigate={navigate} />
      )}
      {screen === 'history' && (
        <HistoryScreen onNavigate={navigate} />
      )}
      {showExport && currentClaimId && (
        <ExportModal claimId={currentClaimId} onClose={goHome} />
      )}
    </div>
  );
}
