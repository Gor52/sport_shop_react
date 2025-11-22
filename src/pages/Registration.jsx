import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '/src/contexts/AuthContext';
import { useTheme } from '/src/contexts/ThemeContext';
import { register as registerAPI } from '/src/api/auth';
import './Login.css';

// Страница регистрации нового пользователя
// Предоставляет форму для создания нового аккаунта
export default function Registration() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { theme } = useTheme();
  // Состояния для формы регистрации
  const [formData, setFormData] = useState({
    last_name: '',
    first_name: '',
    middle_name: '',
    login: '',
    email: '',
    phone_number: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  // Обработчик отправки формы регистрации
  // Валидирует данные и отправляет их на сервер для создания нового аккаунта
  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!formData.last_name || !formData.first_name || !formData.login || !formData.email || !formData.password) {
      setError('Все обязательные поля должны быть заполнены');
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }
    
    if (formData.password.length < 6) {
      setError('Пароль должен содержать минимум 6 символов');
      return;
    }
    
    setLoading(true);
    
    try {
      const response = await registerAPI({
        last_name: formData.last_name,
        first_name: formData.first_name,
        middle_name: formData.middle_name || null,
        login: formData.login,
        email: formData.email,
        phone_number: formData.phone_number || null,
        password: formData.password
      });
      
      login(response.user);
      navigate("/");
    } catch (err) {
      setError(err.message || 'Ошибка регистрации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`login-page ${theme}`}>
      <div className="login-container">
        <div className="login-header">
          <h2>Регистрация в Sportiki</h2>
          <p>Создайте новый аккаунт</p>
        </div>
        
        <form onSubmit={handleRegister} className="login-form">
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
            <label htmlFor="last_name">Фамилия *</label>
            <input
              type="text"
              id="last_name"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              placeholder="Введите вашу фамилию"
              required
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="first_name">Имя *</label>
            <input
              type="text"
              id="first_name"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              placeholder="Введите ваше имя"
              required
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="middle_name">Отчество</label>
            <input
              type="text"
              id="middle_name"
              name="middle_name"
              value={formData.middle_name}
              onChange={handleChange}
              placeholder="Введите ваше отчество (необязательно)"
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="login">Логин *</label>
            <input
              type="text"
              id="login"
              name="login"
              value={formData.login}
              onChange={handleChange}
              placeholder="Придумайте логин"
              required
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Введите ваш email"
              required
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="phone_number">Телефон</label>
            <input
              type="tel"
              id="phone_number"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleChange}
              placeholder="+7 (999) 123-45-67 (необязательно)"
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Пароль *</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Придумайте пароль (минимум 6 символов)"
              required
              disabled={loading}
              minLength={6}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="confirmPassword">Подтвердите пароль *</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Повторите пароль"
              required
              disabled={loading}
            />
          </div>
          
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Регистрация...' : 'Зарегистрироваться'}
          </button>
        </form>
        
        <div className="login-footer">
          <p>Уже есть аккаунт? <Link to="/login" className="register-link">Войти</Link></p>
        </div>
      </div>
    </div>
  );
}

