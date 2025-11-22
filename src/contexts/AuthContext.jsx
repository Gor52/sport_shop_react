import React, { useState, createContext, useContext, useEffect } from 'react';

// Создаем контекст для управления авторизацией пользователей
const AuthContext = createContext();

// Провайдер контекста авторизации
// Управляет состоянием авторизации, данными пользователя и их сохранением в localStorage
export const AuthProvider = ({ children }) => {
  // Состояния для отслеживания авторизации, данных пользователя и загрузки
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // При монтировании компонента загружаем сохраненные данные пользователя из localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedAuth = localStorage.getItem('isAuthenticated');
    
    if (savedUser && savedAuth === 'true') {
      try {
        const userData = JSON.parse(savedUser);
        if (userData.personal_discount === undefined || userData.personal_discount === null) {
          userData.personal_discount = 0;
        } else {
          userData.personal_discount = parseFloat(userData.personal_discount) || 0;
        }
        setUser(userData);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Ошибка при загрузке данных пользователя:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('isAuthenticated');
      }
    }
    setLoading(false);
  }, []);

  // Функция для входа пользователя в систему
  // Сохраняет данные пользователя в состояние и localStorage
  const login = (userData) => {
    setIsAuthenticated(true);
    const normalizedUserData = {
      ...userData,
      personal_discount: parseFloat(userData.personal_discount) || 0
    };
    setUser(normalizedUserData);
    localStorage.setItem('user', JSON.stringify(normalizedUserData));
    localStorage.setItem('isAuthenticated', 'true');
  };

  // Функция для выхода пользователя из системы
  // Очищает состояние и данные из localStorage
  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('isAuthenticated');
  };

  // Функция для обновления данных пользователя
  // Используется при редактировании профиля
  const updateUserData = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  return (
    <AuthContext.Provider value={{
      isAuthenticated,
      user,
      login,
      logout,
      updateUserData,
      loading
    }}>
      {children}
    </AuthContext.Provider>
  );
};

// Хук для использования контекста авторизации в компонентах
// Проверяет, что компонент находится внутри AuthProvider
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within a AuthProvider');
  }
  return context;
};