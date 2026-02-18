import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Welcome from './pages/Welcome';
import LanguageSelection from './pages/LanguageSelection';
import Auth from './pages/Auth';
import PasswordSetup from './pages/PasswordSetup';
import Dashboard from './pages/Dashboard';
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
      </Routes>
    </div>
  );
}

export default App;
