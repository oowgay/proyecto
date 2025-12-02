import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

// 1. Importamos el diseño oscuro (Asegúrate de que esta ruta exista)
import './styles/App.css'; 

// Importa tus páginas
import LoginPage from './pages/LoginPage.jsx';
import MainLayout from './pages/MainLayout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import QuirofanosPage from './pages/QuirofanosPage.jsx'; 
import EquiposPage from './pages/EquiposPage.jsx';
import AdminUsersPage from './pages/AdminUsersPage.jsx'; // Si tienes la página de usuarios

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