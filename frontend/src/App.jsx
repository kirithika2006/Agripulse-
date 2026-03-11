import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Welcome from './pages/Welcome';
import LanguageSelection from './pages/LanguageSelection';
import Auth from './pages/Auth';
import PasswordSetup from './pages/PasswordSetup';
import Dashboard from './pages/Dashboard';
import LoanDetails from './pages/LoanDetails';
import AICropAdvisory from './pages/AICropAdvisory';
import PestDetection from './pages/PestDetection';
import MarketTracking from './pages/MarketTracking';
import YourCrop from './pages/YourCrop/YourCrop';
import YourCropResults from './pages/YourCrop/YourCropResults';
import './App.css';

function App() {
  return (
    <div className="app-container">
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/language" element={<LanguageSelection />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/password-setup" element={<PasswordSetup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/loan-details" element={<LoanDetails />} />
        <Route path="/ai-advisory" element={<AICropAdvisory />} />
        <Route path="/pest-detection" element={<PestDetection />} />
        <Route path="/market-tracking" element={<MarketTracking />} />
        <Route path="/your-crop" element={<YourCrop />} />
        <Route path="/your-crop-results" element={<YourCropResults />} />
      </Routes>
    </div>
  );
}

export default App;
