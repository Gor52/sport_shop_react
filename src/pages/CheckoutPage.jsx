import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '/src/contexts/CartContext';
import { useAuth } from '/src/contexts/AuthContext';
import { useTheme } from '/src/contexts/ThemeContext';
import { getPaymentTypes } from '/src/api/payment-types';
import { createOrder } from '/src/api/orders';
import { getUserById } from '/src/api/users';
import './CheckoutPage.css';

// Страница оформления заказа
// Позволяет выбрать способ оплаты, указать адрес доставки и оформить заказ
const CheckoutPage = () => {
  const navigate = useNavigate();
  const { cart, getTotalPrice, getSubtotal, getDiscountAmount, clearCart } = useCart();
  const { user } = useAuth();
  const { theme } = useTheme();
  
  // Вычисляем суммы и скидки для отображения
  const personalDiscount = parseFloat(user?.personal_discount) || 0;
  const subtotal = getSubtotal();
  const discountAmount = getDiscountAmount();
  const total = getTotalPrice();
  // Состояния для формы оформления заказа
  const [paymentTypes, setPaymentTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    payment_type_id: '',
    delivery_address: '',
    delivery_date: '',
    order_comment: ''
  });

  // Загружаем типы оплаты при монтировании компонента
  useEffect(() => {
    const loadPaymentTypes = async () => {
      try {
        const data = await getPaymentTypes();
        setPaymentTypes(data);
        if (data.length > 0) {
          setFormData(prev => ({ ...prev, payment_type_id: data[0].id_payment_type }));
        }
      } catch (err) {
        console.error('Ошибка при загрузке типов оплаты:', err);
      }
    };

    loadPaymentTypes();
  }, []);

  // Если у пользователя есть адрес по умолчанию, подставляем его в форму
  useEffect(() => {
    if (user?.default_address) {
      setFormData(prev => ({ ...prev, delivery_address: user.default_address }));
    }
  }, [user]);

  // Обработчик изменения полей формы
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError(null);
  };

  // Обработчик отправки формы оформления заказа
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!formData.payment_type_id) {
      setError('Выберите способ оплаты');
      setLoading(false);
      return;
    }

    if (!formData.delivery_address.trim()) {
      setError('Введите адрес доставки');
      setLoading(false);
      return;
    }

    if (!formData.delivery_date) {
      setError('Выберите дату доставки');
      setLoading(false);
      return;
    }

    const deliveryDate = new Date(formData.delivery_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (deliveryDate < today) {
      setError('Дата доставки не может быть в прошлом');
      setLoading(false);
      return;
    }

    if (cart.length === 0) {
      setError('Корзина пуста');
      setLoading(false);
      return;
    }

    try {
      let comment = formData.order_comment.trim();
      if (formData.delivery_date) {
        const deliveryDateFormatted = new Date(formData.delivery_date).toLocaleDateString('ru-RU');
        if (comment) {
          comment = `Дата доставки: ${deliveryDateFormatted}. ${comment}`;
        } else {
          comment = `Дата доставки: ${deliveryDateFormatted}`;
        }
      }

      const orderData = {
        user_id: user.id,
        payment_type_id: parseInt(formData.payment_type_id),
        order_date: new Date().toISOString().split('T')[0],
        delivery_address: formData.delivery_address.trim(),
        order_status: 'новый',
              order_comment: comment || null,
              total_cost: total,
              products: cart.map(item => ({
          product_id: item.id_product || item.id,
          quantity: item.quantity
        }))
      };

      await createOrder(orderData);
      
      await clearCart();
      
      navigate('/order-success');
    } catch (err) {
      setError(err.message || 'Ошибка при оформлении заказа');
      console.error('Ошибка при оформлении заказа:', err);
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className={`checkout-page ${theme}`}>
        <div className="checkout-container">
          <h2>Корзина пуста</h2>
          <p>Добавьте товары в корзину перед оформлением заказа</p>
          <button className="back-to-cart-btn" onClick={() => navigate('/cart')}>
            Вернуться в корзину
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`checkout-page ${theme}`}>
      <div className="checkout-container">
        <h2>Оформление заказа</h2>
        
        {error && (
          <div className="error-message">{error}</div>
        )}

        <div className="checkout-content">
          <div className="order-summary">
            <h3>Товары в заказе</h3>
            <div className="order-items">
              {cart.map(item => {
                const itemId = item.id || item.id_product;
                const itemName = item.name || item.product_name;
                const itemPrice = parseFloat(item.price) || 0;
                
                return (
                  <div key={itemId} className="order-item">
                    <div className="order-item-info">
                      <span className="order-item-name">{itemName}</span>
                      <span className="order-item-quantity">x{item.quantity}</span>
                    </div>
                    <span className="order-item-price">
                      {(itemPrice * item.quantity).toFixed(2)} ₽
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="order-summary-breakdown">
              <div className="order-summary-row">
                <span>Сумма товаров:</span>
                <span>{subtotal.toFixed(2)} ₽</span>
              </div>
              {personalDiscount > 0 && discountAmount > 0 && (
                <div className="order-summary-row discount-row">
                  <span>Персональная скидка ({personalDiscount}%):</span>
                  <span className="discount-amount">-{discountAmount.toFixed(2)} ₽</span>
                </div>
              )}
              <div className="order-total">
                <strong>Итого: {total.toFixed(2)} ₽</strong>
              </div>
            </div>
          </div>

          <form className="checkout-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="payment_type_id">Способ оплаты *</label>
              <select
                id="payment_type_id"
                name="payment_type_id"
                value={formData.payment_type_id}
                onChange={handleChange}
                required
              >
                <option value="">Выберите способ оплаты</option>
                {paymentTypes.map(paymentType => (
                  <option key={paymentType.id_payment_type} value={paymentType.id_payment_type}>
                    {paymentType.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="delivery_address">Адрес доставки *</label>
              <textarea
                id="delivery_address"
                name="delivery_address"
                value={formData.delivery_address}
                onChange={handleChange}
                required
                rows="3"
                placeholder="Введите полный адрес доставки"
              />
              {user?.default_address && (
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, delivery_address: user.default_address }))}
                  style={{
                    marginTop: '0.5rem',
                    padding: '0.5rem 1rem',
                    fontSize: '0.9rem',
                    backgroundColor: '#e3f2fd',
                    color: '#1976d2',
                    border: '1px solid #1976d2',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Использовать адрес по умолчанию
                </button>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="delivery_date">Дата доставки *</label>
              <input
                type="date"
                id="delivery_date"
                name="delivery_date"
                value={formData.delivery_date}
                onChange={handleChange}
                required
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="form-group">
              <label htmlFor="order_comment">Комментарий к заказу</label>
              <textarea
                id="order_comment"
                name="order_comment"
                value={formData.order_comment}
                onChange={handleChange}
                rows="4"
                placeholder="Дополнительная информация для курьера (необязательно)"
              />
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={() => navigate('/cart')}
                disabled={loading}
              >
                Отмена
              </button>
              <button
                type="submit"
                className="submit-btn"
                disabled={loading}
              >
                {loading ? 'Оформление...' : 'Оформить заказ'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;

