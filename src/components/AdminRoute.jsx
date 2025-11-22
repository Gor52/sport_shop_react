import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '/src/contexts/AuthContext';

// Компонент-обертка для защиты админских маршрутов
// Проверяет не только авторизацию, но и наличие прав администратора
const AdminRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();
  
  // Пока идет загрузка данных авторизации, показываем индикатор загрузки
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
  
  // Если пользователь не авторизован, перенаправляем на страницу входа
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  // Проверяем, является ли пользователь администратором
  const isAdmin = user?.role_title === 'admin';
  
  // Если пользователь не администратор, перенаправляем на главную страницу
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute;

