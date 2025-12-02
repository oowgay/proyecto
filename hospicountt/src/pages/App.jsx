import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Imports normales
import LoginPage from './LoginPage';
import MainLayout from './MainLayout';
import DashboardPage from './DashboardPage';
import QuirofanosPage from './QuirofanosPage';
import EquiposPage from './EquiposPage';
import AdminUsersPage from './AdminUsersPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        
        <Route path="/app" element={<MainLayout />}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="usuarios" element={<AdminUsersPage />} />
          <Route path="quirofanos" element={<QuirofanosPage />} />
          <Route path="equipos" element={<EquiposPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;