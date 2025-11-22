import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '/src/contexts/AuthContext';
import { useTheme } from '/src/contexts/ThemeContext';
import { login as loginAPI } from '/src/api/auth';
import './Login.css';

// Страница входа в систему
// Предоставляет форму для авторизации пользователя
export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { theme } = useTheme();
  // Состояния для формы входа
  const [formData, setFormData] = useState({
    login: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Получаем сообщение об ошибке из состояния навигации
  const state = location.state || {};
  const messageFromState = state.message || '';
  
  // Отображаем сообщение об ошибке, если оно было передано через навигацию
  useEffect(() => {
    if (messageFromState) {
      setError(messageFromState);
    }
  }, [messageFromState]);

  // Обработчик изменения полей формы
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  // Обработчик отправки формы входа
  // Отправляет данные на сервер и авторизует пользователя при успехе
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const response = await loginAPI({
        login: formData.login,
        password: formData.password
      });
      
      login(response.user);
      const from = state.from || '/';
      navigate(from);
    } catch (err) {
      setError(err.message || 'Ошибка авторизации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`login-page ${theme}`}>
      <div className="login-container">
        <div className="login-header">
          <h2>Вход в Sportiki</h2>
          <p>Войдите в свой аккаунт</p>
        </div>
        
        <form onSubmit={handleLogin} className="login-form">
          {error && (
            <div className="error-message" style={{
              padding: '12px',
              backgroundColor: '#fee',
              color: '#c33',
              borderRadius: '8px',
              marginBottom: '20px',
              textAlign: 'center'
            }}>
              {error}
            </div>
          )}
          
          <div className="form-group">
            <label htmlFor="login">Логин или Email</label>
            <input
              type="text"
              id="login"
              name="login"
              value={formData.login}
              onChange={handleChange}
              placeholder="Введите ваш логин или email"
              required
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Пароль</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Введите ваш пароль"
              required
              disabled={loading}
            />
          </div>
          
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Вход...' : 'Войти'}
          </button>
        </form>
        
        <div className="login-footer">
          <p>Нет аккаунта? <Link to="/register" className="register-link">Зарегистрироваться</Link></p>
        </div>
      </div>
    </div>
  );
}