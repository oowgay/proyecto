import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './index.css';

// Importa tus páginas (reutilizamos los nombres de archivo)
import LoginPage from './pages/LoginPage.jsx';
import MainLayout from './pages/MainLayout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import QuirofanosPage from './pages/QuirofanosPage.jsx'; // Ahora gestiona Áreas Críticas
import EquiposPage from './pages/EquiposPage.jsx';       // Ahora gestiona Inventario

const router = createBrowserRouter([
  {
    path: '/',
    element: <LoginPage />,
  },
  {
    path: '/app',
    element: <MainLayout />,
    children: [
      {
        path: 'dashboard',
        element: <DashboardPage />,
      },
      {
        // Mantenemos la ruta URL 'quirofanos' o la cambiamos a 'areas-criticas' si prefieres
        // Para simplificar, usaremos la URL nueva para que coincida con la lógica
        path: 'areas-criticas', 
        element: <QuirofanosPage />,
      },
      {
        path: 'inventario',
        element: <EquiposPage />,
      },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById('root')).render(
  <RouterProvider router={router} />
);