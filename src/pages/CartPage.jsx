import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '/src/contexts/CartContext';
import { useTheme } from '/src/contexts/ThemeContext';
import { useAuth } from '/src/contexts/AuthContext';
import './CartPage.css';

// Страница корзины покупок
// Отображает товары в корзине, позволяет изменять количество и удалять товары
const CartPage = () => {
  // Получаем функции и данные из контекстов
  const { cart, removeFromCart, updateQuantity, getTotalPrice, getSubtotal, getDiscountAmount } = useCart();
  const { theme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Вычисляем суммы и скидки для отображения
  const personalDiscount = parseFloat(user?.personal_discount) || 0;
  const subtotal = getSubtotal();
  const discountAmount = getDiscountAmount();
  const total = getTotalPrice();
  
  // Проверяем, является ли пользователь администратором
  const isAdmin = user?.role_title === 'admin' || user?.role === 'admin';
  
  if (isAdmin) {
    return (
      <div className={`cart-page ${theme}`}>
        <h2>Корзина недоступна</h2>
        <p className="empty-cart-message">
          Администраторы не могут использовать корзину. 
          Для управления товарами используйте админ-панель.
        </p>
        <button className="back-to-shop-btn" onClick={() => navigate('/admin')}> Перейти в админ-панель</button>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className={`cart-page ${theme}`}>
        <h2>Корзина пуста</h2>
        <p className="empty-cart-message">Добавьте товары из каталога</p>
        <button className="back-to-shop-btn" onClick={() => navigate('/products')}>
          Перейти к товарам
        </button>
      </div>
    );
  }

  return (
    <div className={`cart-page ${theme}`}>
      <h2>Ваша корзина</h2>
            <div className="cart-items">
              {cart.map(item => {
                const itemId = item.id || item.id_product;
          const itemName = item.name || item.product_name;
          const itemImage = item.image || item.product_image || 'https://via.placeholder.com/200?text=No+Image';
          const itemPrice = parseFloat(item.price) || 0;
          
          return (
            <div key={itemId} className="cart-item">
            <div className="cart-item-image">
                <img 
                  src={itemImage} 
                  alt={itemName}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/200?text=No+Image';
                  }}
                />
            </div>
            <div className="cart-item-details">
                <h3>{itemName}</h3>
                {item.category && (
                  <p className="cart-item-category">Категория: {item.category}</p>
                )}
                {item.manufacturer && (
                  <p className="cart-item-manufacturer">Производитель: {item.manufacturer}</p>
                )}
                <p className="cart-item-price">{itemPrice.toFixed(2)} ₽</p>
            </div>
            <div className="cart-item-controls">
              <div className="quantity-controls">
                <button className="quantity-btn" onClick={() => updateQuantity(itemId, item.quantity - 1)}>-</button>
                <span className="quantity-display">{item.quantity}</span>
                <button className="quantity-btn" onClick={() => updateQuantity(itemId, item.quantity + 1)}>+</button>
              </div>
              <button className="remove-btn" onClick={() => removeFromCart(itemId)}>Удалить</button>
            </div>
            <div className="cart-item-total">
                {(itemPrice * item.quantity).toFixed(2)} ₽
            </div>
          </div>
          );
        })}
      </div>
      <div className="cart-summary">
        <div className="cart-total-breakdown">
          <div className="cart-summary-row">
            <span>Сумма товаров:</span>
            <span>{subtotal.toFixed(2)} ₽</span>
          </div>
          {personalDiscount > 0 && discountAmount > 0 && (
            <div className="cart-summary-row discount-row">
              <span>Персональная скидка ({personalDiscount}%):</span>
              <span className="discount-amount">-{discountAmount.toFixed(2)} ₽</span>
            </div>
          )}
        <div className="cart-total">
            <strong>Итого: {total.toFixed(2)} ₽</strong>
          </div>
        </div>
        <div className="cart-actions">
          <button className="checkout-btn" onClick={() => navigate('/checkout')}>Оформить заказ</button>
        </div>
      </div>
    </div>
  );
};

export default CartPage;