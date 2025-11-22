import React, { useState, createContext, useContext } from 'react';

// Создаем контекст для управления темой приложения 
const ThemeContext = createContext();

// Управляет текущей темой приложения и предоставляет функцию для её переключения
export const ThemeProvider = ({ children }) => {
  // Состояние темы, по умолчанию светлая
  const [theme, setTheme] = useState('light');

  // Функция для переключения между светлой и темной темой
  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Хук для использования контекста темы в компонентах
// Проверяет, что компонент находится внутри ThemeProvider
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};