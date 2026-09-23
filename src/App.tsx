import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { DisclaimerBanner } from './components/DisclaimerBanner';

import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { UploadPage } from './pages/UploadPage';
import { AnalysisPage } from './pages/AnalysisPage';
import { ComparisonPage } from './pages/ComparisonPage';
import { HistoryPage } from './pages/HistoryPage';
import { SearchPage } from './pages/SearchPage';
import { ReportsPage } from './pages/ReportsPage';
import { AdminPage } from './pages/AdminPage';
import { ModelPerformancePage } from './pages/ModelPerformancePage';
import { loadSampleContractsApi } from './services/api';

export function MainAppContent() {
  const [activeTab, setActiveTab] = useState<string>('upload');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  const handleDocumentAnalyzed = (docId: string) => {
    setSelectedDocId(docId);
    setActiveTab('analysis');
  };

  const handleSelectDocument = (docId: string) => {
    setSelectedDocId(docId);
    setActiveTab('analysis');
  };

  const handleLoadSamples = async () => {
    try {
      await loadSampleContractsApi();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans flex flex-col">
      {/* Top Legal Disclaimer Banner */}
      <DisclaimerBanner />

      {/* Main App Navigation Header */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="flex-1 flex w-full">
        {/* Persistent Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} selectedDocId={selectedDocId} />

        {/* Dynamic Page Workspace */}
        <main className="flex-1 p-6 md:p-8 overflow-x-hidden">
          {activeTab === 'landing' && (
            <LandingPage setActiveTab={setActiveTab} onLoadSamples={handleLoadSamples} />
          )}

          {activeTab === 'dashboard' && (
            <DashboardPage setActiveTab={setActiveTab} onSelectDocument={handleSelectDocument} />
          )}

          {activeTab === 'upload' && (
            <UploadPage onDocumentAnalyzed={handleDocumentAnalyzed} />
          )}

          {activeTab === 'analysis' && (
            <AnalysisPage
              documentId={selectedDocId}
              setActiveTab={setActiveTab}
              onSelectDocument={handleSelectDocument}
              onCompareWith={(docId) => {
                setSelectedDocId(docId);
                setActiveTab('comparison');
              }}
            />
          )}

          {activeTab === 'comparison' && (
            <ComparisonPage />
          )}

          {activeTab === 'history' && (
            <HistoryPage
              onSelectDocument={handleSelectDocument}
              onCompareDocument={(id) => {
                setSelectedDocId(id);
                setActiveTab('comparison');
              }}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'search' && (
            <SearchPage onSelectDocument={handleSelectDocument} setActiveTab={setActiveTab} />
          )}

          {activeTab === 'reports' && (
            <ReportsPage documentId={selectedDocId} />
          )}

          {activeTab === 'admin' && (
            <AdminPage />
          )}

          {activeTab === 'model-performance' && (
            <ModelPerformancePage />
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}
