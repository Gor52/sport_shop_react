import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '/src/contexts/AuthContext';

// Компонент-обертка для защиты маршрутов, требующих авторизации
// Проверяет, авторизован ли пользователь, и перенаправляет на страницу входа, если нет
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  // Пока идет загрузка данных авторизации, показывается индикатор загрузки
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '50vh' 
      }}>
        <div>Загрузка...</div>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;