import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '/src/contexts/ThemeContext';
import { useAuth } from '/src/contexts/AuthContext';
import './Dashboard.css';

// Главная страница приложения (витрина)
// Отображает приветственный блок, преимущества магазина, категории товаров и информацию о магазине
const Dashboard = () => {
  const { theme } = useTheme();
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Обработчик выхода из системы
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={`dashboard-page ${theme}`}>
      <section className="hero-section">
        <h1 className="hero-title">Sportiki</h1>
        <p className="hero-subtitle">Экипировка для чемпионов</p>
        {isAuthenticated && (
        <div className="user-welcome">
          <p>Добро пожаловать, <strong>{user?.name}</strong>!</p>
        </div>
        )}
        <div className="hero-buttons">
        <button className="hero-cta" onClick={() => navigate('/products')}>
          Смотреть каталог
        </button>
          {!isAuthenticated && (
            <button 
              className="hero-cta" 
              onClick={() => navigate('/login')}
            >
              Войти
            </button>
          )}
          {isAuthenticated && user?.role_title === 'admin' && (
            <button 
              className="hero-cta admin" 
              onClick={() => navigate('/admin')}
            >
              Админ-панель
            </button>
          )}
        </div>
      </section>

      <section className="features-section">
        <div className={`feature-card ${theme}`}>
          <div className="feature-icon"></div>
          <h3 className="feature-title">Быстрая доставка</h3>
          <p>Доставка по всей России за 1-3 дня</p>
        </div>
        <div className={`feature-card ${theme}`}>
          <div className="feature-icon"></div>
          <h3 className="feature-title">Гарантия качества</h3>
          <p>Только оригинальная продукция от брендов</p>
        </div>
        <div className={`feature-card ${theme}`}>
          <div className="feature-icon"></div>
          <h3 className="feature-title">Профессиональный подход</h3>
          <p>Консультации от опытных спортсменов</p>
        </div>
      </section>

      <section className={`categories-section ${theme}`}>
        <h2 className="categories-title">Категории товаров</h2>
        <div className="categories-grid">
          <div className="category-card">
            <div className="category-icon"></div>
            <h3>Одежда</h3>
            <p>Футболки, шорты, костюмы</p>
          </div>
          <div className="category-card">
            <div className="category-icon"></div>
            <h3>Обувь</h3>
            <p>Кроссовки, бутсы, кеды</p>
          </div>
          <div className="category-card">
            <div className="category-icon"></div>
            <h3>Инвентарь</h3>
            <p>Мячи, ракетки, аксессуары</p>
          </div>
          <div className="category-card">
            <div className="category-icon"></div>
            <h3>Тренажеры</h3>
            <p>Гантели, скакалки, экипировка</p>
          </div>
        </div>
      </section>

      <section className={`about-section ${theme}`}>
        <h2 className="about-title">О нашем магазине</h2>
        <p className="about-text">
          Sportiki - это ведущий спортивный магазин, предлагающий широкий ассортимент 
          качественной экипировки и инвентаря для профессиональных спортсменов и любителей. 
          Мы работаем только с проверенными брендами и гарантируем качество каждой покупки.
        </p>
        <div className="dashboard-actions">
          <button className="dashboard-btn primary" onClick={() => navigate('/products')}>Перейти к товарам</button>
          {isAuthenticated ? (
            <>
          <button className="dashboard-btn secondary" onClick={() => navigate('/cart')}>Корзина</button>
          <button className="dashboard-btn danger" onClick={handleLogout}>Выйти</button>
            </>
          ) : (
            <button className="dashboard-btn secondary" onClick={() => navigate('/login')}>Войти</button>
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;