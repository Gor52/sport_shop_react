import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '/src/contexts/ThemeContext';
import './OrderSuccessPage.css';

const OrderSuccessPage = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();

  return (
    <div className={`order-success-page ${theme}`}>
      <div className="success-container">
        <div className="success-icon"></div>
        <h2>Заказ успешно оформлен!</h2>
        <p>Спасибо за ваш заказ. Мы свяжемся с вами в ближайшее время для подтверждения.</p>
        <div className="success-actions">
          <button className="home-btn" onClick={() => navigate('/')}>
            На главную
          </button>
          <button className="products-btn" onClick={() => navigate('/products')}>
            Продолжить покупки
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;

