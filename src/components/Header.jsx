import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTheme } from '/src/contexts/ThemeContext';
import { useCart } from '/src/contexts/CartContext';
import { useAuth } from '/src/contexts/AuthContext';
import './Header.css';

// Компонент шапки сайта, содержит навигацию, переключатель темы, информацию о пользователе и кнопку корзины
const Header = () => {
  // Получаем функции и данные из контекстов
  const { theme, toggleTheme } = useTheme();
  const { getTotalItems } = useCart();
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  // Обработчик выхода из системы
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userName = user?.first_name || user?.name || 'Пользователь';

  return (
    <header className={`app-header ${theme}`}>
      <div className="header-content">
        <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          <div className="logo-text">
            <h1>Sportiki</h1>
          <p>Ваш спортивный магазин</p>
          </div>
        </div>
        
        <nav className="main-nav">
          <NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''}>
            <span className="nav-text">Главная</span>
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => isActive ? 'active' : ''}>
            <span className="nav-text">Товары</span>
          </NavLink>
        </nav>

        <div className="header-controls">
          <button 
            className="theme-toggle-btn" 
            onClick={toggleTheme}
            title={theme === 'light' ? 'Переключить на тёмную тему' : 'Переключить на светлую тему'}
          >
            <span className="theme-icon">{theme === 'light' ? '☽' : '☀'}</span>
          </button>
          
          {isAuthenticated ? (
            <>
              {user?.role_title === 'admin' && (
                <button 
                  className="admin-btn" 
                  onClick={() => navigate('/admin')}
                  title="Админ-панель"
                >
                  <span className="btn-text">Админ</span>
                </button>
              )}
            <div className="user-menu">
                <div className="user-info">
                  <span className="user-greeting">Привет, {userName}!</span>
                </div>
                <button 
                  className="profile-btn" 
                  onClick={() => navigate('/profile')}
                  title="Личный кабинет"
                >
                  <span className="btn-text">Профиль</span>
                </button>
                <button 
                  className="logout-btn" 
                  onClick={handleLogout}
                  title="Выйти из аккаунта"
                >
                  <span className="btn-text">Выйти</span>
              </button>
            </div>
            </>
          ) : (
            <button 
              className="login-header-btn" 
              onClick={() => navigate('/login')}
            >
              <span className="btn-text">Войти</span>
            </button>
          )}
          
          {user?.role_title !== 'admin' && (
            <button 
              className="cart-btn" 
              onClick={() => {
                if (!isAuthenticated) {
                  navigate('/login', { state: { from: '/cart', message: 'Для просмотра корзины необходимо войти в систему' } });
                } else {
                  navigate('/cart');
                }
              }}
              title="Корзина"
            >
              <span className="btn-text">Корзина</span>
              {isAuthenticated && getTotalItems() > 0 && (
                <span className="cart-counter">{getTotalItems()}</span>
              )}
          </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;