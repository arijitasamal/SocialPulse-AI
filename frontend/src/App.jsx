import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import useStore from './store/store';

// Import all 18 pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SingleAnalysis from './pages/SingleAnalysis';
import BulkAnalysis from './pages/BulkAnalysis';
import Analytics from './pages/Analytics';
import BrandMonitoring from './pages/BrandMonitoring';
import ModelComparison from './pages/ModelComparison';
import DatasetManagement from './pages/DatasetManagement';
import WordCloud from './pages/WordCloud';
import TrendAnalysis from './pages/TrendAnalysis';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import AdminPanel from './pages/AdminPanel';
import AdminDatasetManager from './pages/AdminDatasetManager';
import ErrorPage from './pages/ErrorPage';
import LoadingSplash from './pages/LoadingSplash';

import CommandPalette from './components/admin/CommandPalette';

// Authentication Route Guard
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, user } = useStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (requireAdmin && user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

function App() {
  return (
    <Router>
      {/* Toast notifications rendering container */}
      <Toaster position="top-right" toastOptions={{ duration: 4000, style: { fontSize: '12px', borderRadius: '10px' } }} />
      
      {/* Command Palette handler overlay */}
      <CommandPalette />
      
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/splash" element={<LoadingSplash />} />
        
        {/* Protected general routes */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/analysis/single" element={<ProtectedRoute><SingleAnalysis /></ProtectedRoute>} />
        <Route path="/analysis/bulk" element={<ProtectedRoute><BulkAnalysis /></ProtectedRoute>} />
        <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
        <Route path="/brand" element={<ProtectedRoute><BrandMonitoring /></ProtectedRoute>} />
        <Route path="/models" element={<ProtectedRoute><ModelComparison /></ProtectedRoute>} />
        <Route path="/datasets" element={<ProtectedRoute><DatasetManagement /></ProtectedRoute>} />
        <Route path="/word-cloud" element={<ProtectedRoute><WordCloud /></ProtectedRoute>} />
        <Route path="/trends" element={<ProtectedRoute><TrendAnalysis /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        
        {/* Protected admin routes */}
        <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminPanel /></ProtectedRoute>} />
        <Route path="/admin/datasets" element={<ProtectedRoute requireAdmin><AdminDatasetManager /></ProtectedRoute>} />
        
        {/* Diagnostic Error handlers */}
        <Route path="/500" element={<ErrorPage code={500} message="Internal server error has occurred. Retrying diagnostic routines..." />} />
        <Route path="*" element={<ErrorPage code={404} message="Requested path could not be resolved." />} />
      </Routes>
    </Router>
  );
}

export default App;
