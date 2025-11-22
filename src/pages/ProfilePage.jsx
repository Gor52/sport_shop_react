import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '/src/contexts/AuthContext';
import { useTheme } from '/src/contexts/ThemeContext';
import { getUserById, updateUser, deleteUser } from '/src/api/users';
import { getOrdersByUserId } from '/src/api/orders';
import './ProfilePage.css';

// Страница личного кабинета пользователя
// Позволяет просматривать и редактировать данные профиля, а также просматривать историю заказов
const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, login, logout, updateUserData } = useAuth();
  const { theme } = useTheme();
  // Состояния для управления страницей
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  // Данные формы для редактирования профиля
  const [formData, setFormData] = useState({
    last_name: '',
    first_name: '',
    middle_name: '',
    login: '',
    email: '',
    phone_number: '',
    default_address: '',
    user_password: '',
    confirm_password: '',
    personal_discount: 0
  });
  const [userData, setUserData] = useState(null);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  
  // Проверяем, является ли пользователь администратором
  const isAdmin = user?.role_title === 'admin' || user?.role === 'admin';

  // Загружаем данные пользователя при монтировании компонента
  useEffect(() => {
    const loadUserData = async () => {
      if (!user?.id) {
        setError('Пользователь не найден');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await getUserById(user.id);
        setUserData(data);
        setFormData({
          last_name: data.last_name || '',
          first_name: data.first_name || '',
          middle_name: data.middle_name || '',
          login: data.login || '',
          email: data.email || '',
          phone_number: data.phone_number || '',
          default_address: data.default_address || '',
          user_password: '',
          confirm_password: '',
          personal_discount: data.personal_discount || 0
        });
        setError(null);
      } catch (err) {
        setError(err.message);
        console.error('Ошибка при загрузке данных пользователя:', err);
      } finally {
        setLoading(false);
      }
    };

    loadUserData();
  }, [user]);

  // Загружаем заказы пользователя, когда он открывает раздел истории заказов
  useEffect(() => {
    const loadOrders = async () => {
      if (!user?.id || !showOrders) {
        return;
      }

      try {
        setOrdersLoading(true);
        const ordersData = await getOrdersByUserId(user.id);
        setOrders(ordersData);
      } catch (err) {
        console.error('Ошибка при загрузке заказов:', err);
      } finally {
        setOrdersLoading(false);
      }
    };

    loadOrders();
  }, [user?.id, showOrders]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError(null);
    setSuccess(null);
  };

  const handleEdit = () => {
    setIsEditing(true);
    setError(null);
    setSuccess(null);
  };

  const handleCancel = () => {
    setIsEditing(false);
    if (userData) {
      setFormData({
        last_name: userData.last_name || '',
        first_name: userData.first_name || '',
        middle_name: userData.middle_name || '',
        login: userData.login || '',
        email: userData.email || '',
        phone_number: userData.phone_number || '',
        default_address: userData.default_address || '',
        user_password: '',
        confirm_password: '',
        personal_discount: userData.personal_discount || 0
      });
    }
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!formData.last_name || !formData.first_name || !formData.login || !formData.email) {
      setError('Все обязательные поля должны быть заполнены');
      return;
    }

    if (formData.user_password && formData.user_password !== formData.confirm_password) {
      setError('Пароли не совпадают');
      return;
    }

    if (formData.user_password && formData.user_password.length < 6) {
      setError('Пароль должен быть не менее 6 символов');
      return;
    }

    try {
      const updateData = {
        last_name: formData.last_name.trim(),
        first_name: formData.first_name.trim(),
        middle_name: formData.middle_name?.trim() || null,
        login: formData.login.trim(),
        email: formData.email.trim(),
        phone_number: formData.phone_number?.trim() || null,
        default_address: formData.default_address?.trim() || null,
        personal_discount: userData.personal_discount || 0,
        role_id: userData.role_id
      };

      if (formData.user_password) {
        updateData.user_password = formData.user_password;
      }

      const updatedUser = await updateUser(user.id, updateData);
      
      const fullUserData = await getUserById(user.id);
      
      updateUserData({
        id: fullUserData.id_user,
        id_user: fullUserData.id_user,
        name: `${fullUserData.first_name} ${fullUserData.last_name}`,
        login: fullUserData.login,
        email: fullUserData.email,
        phone_number: fullUserData.phone_number,
        default_address: fullUserData.default_address,
        personal_discount: parseInt(fullUserData.personal_discount) || 0,
        role_id: fullUserData.role_id,
        role: fullUserData.role_title || user.role,
        role_title: fullUserData.role_title
      });

      setUserData(fullUserData);
      setIsEditing(false);
      setSuccess('Данные успешно обновлены!');
      setFormData({
        ...formData,
        user_password: '',
        confirm_password: ''
      });
    } catch (err) {
      setError(err.message || 'Ошибка при обновлении данных');
      console.error('Ошибка при обновлении:', err);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Вы уверены, что хотите удалить свой аккаунт? Это действие нельзя отменить!')) {
      return;
    }

    const confirmText = prompt('Для подтверждения введите "УДАЛИТЬ"');
    if (confirmText !== 'УДАЛИТЬ') {
      alert('Подтверждение не совпало. Удаление отменено.');
      return;
    }

    try {
      await deleteUser(user.id);
      alert('Аккаунт успешно удален');
      logout();
      navigate('/login');
    } catch (err) {
      setError(err.message || 'Ошибка при удалении аккаунта');
      console.error('Ошибка при удалении:', err);
    }
  };

  if (loading) {
    return (
      <div className={`profile-page ${theme}`}>
        <div className="profile-container">
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <div>Загрузка данных...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !userData) {
    return (
      <div className={`profile-page ${theme}`}>
        <div className="profile-container">
          <div style={{ textAlign: 'center', padding: '3rem', color: 'red' }}>
            <div>Ошибка: {error}</div>
            <button 
              className="back-btn"
              onClick={() => navigate('/')}
              style={{ marginTop: '1rem' }}
            >
              Вернуться на главную
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`profile-page ${theme}`}>
      <div className="profile-container">
        <div className="profile-header">
          <h2>Личный кабинет</h2>
          {!isEditing && (
            <button className="edit-btn" onClick={handleEdit}>
              Редактировать
            </button>
          )}
        </div>

        {error && (
          <div className="error-message">{error}</div>
        )}

        {success && (
          <div className="success-message">{success}</div>
        )}

        {isEditing ? (
          <form className="profile-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="last_name">Фамилия *</label>
              <input
                type="text"
                id="last_name"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                required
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
                required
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
                required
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
                required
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
                placeholder="+7 (999) 123-45-67"
              />
            </div>

            <div className="form-group">
              <label htmlFor="default_address">Адрес по умолчанию</label>
              <textarea
                id="default_address"
                name="default_address"
                value={formData.default_address}
                onChange={handleChange}
                rows="3"
                placeholder="Введите адрес по умолчанию для доставки"
              />
            </div>

            <div className="form-group">
              <label htmlFor="user_password">Новый пароль (оставьте пустым, если не хотите менять)</label>
              <input
                type="password"
                id="user_password"
                name="user_password"
                value={formData.user_password}
                onChange={handleChange}
              />
            </div>

            {formData.user_password && (
              <div className="form-group">
                <label htmlFor="confirm_password">Подтвердите новый пароль</label>
                <input
                  type="password"
                  id="confirm_password"
                  name="confirm_password"
                  value={formData.confirm_password}
                  onChange={handleChange}
                />
              </div>
            )}

            <div className="form-actions">
              <button type="button" className="cancel-btn" onClick={handleCancel}>
                Отмена
              </button>
              <button type="submit" className="save-btn">
                Сохранить
              </button>
            </div>
          </form>
        ) : (
          <div className="profile-info">
            <div className="info-row">
              <span className="info-label">Фамилия:</span>
              <span className="info-value">{userData?.last_name || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Имя:</span>
              <span className="info-value">{userData?.first_name || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Отчество:</span>
              <span className="info-value">{userData?.middle_name || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Логин:</span>
              <span className="info-value">{userData?.login || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Email:</span>
              <span className="info-value">{userData?.email || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Телефон:</span>
              <span className="info-value">{userData?.phone_number || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Адрес по умолчанию:</span>
              <span className="info-value">{userData?.default_address || '-'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Персональная скидка:</span>
              <span className="info-value">{userData?.personal_discount || 0}%</span>
            </div>
            <div className="info-row">
              <span className="info-label">Роль:</span>
              <span className="info-value">{userData?.role_title || user?.role || '-'}</span>
            </div>
          </div>
        )}

        {!isAdmin && (
          <div className="orders-section">
          <div className="orders-header">
            <h3>Мои заказы</h3>
            <button 
              className="toggle-orders-btn"
              onClick={() => setShowOrders(!showOrders)}
            >
              {showOrders ? '▼ Скрыть' : '▶ Показать'} ({orders.length})
            </button>
          </div>

          {showOrders && (
            <div className="orders-content">
              {ordersLoading ? (
                <div className="orders-loading">Загрузка заказов...</div>
              ) : orders.length === 0 ? (
                <div className="no-orders">
                  У вас пока нет заказов. 
                  <button 
                    className="go-to-products-btn"
                    onClick={() => navigate('/products')}
                  >
                    Перейти к товарам
                  </button>
                </div>
              ) : (
                <div className="orders-list">
                  {orders.map(order => (
                    <div key={order.id_order} className="order-card">
                      <div className="order-header">
                        <div className="order-number">
                          <strong>Заказ #{order.id_order}</strong>
                        </div>
                        <div className="order-date">
                          {new Date(order.order_date).toLocaleDateString('ru-RU', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </div>
                        <div className={`order-status order-status-${order.order_status?.toLowerCase().replace(' ', '-')}`}>
                          {order.order_status || 'новый'}
                        </div>
                      </div>

                      <div className="order-details">
                        <div className="order-detail-row">
                          <span className="detail-label">Способ оплаты:</span>
                          <span className="detail-value">{order.payment_type_title || '-'}</span>
                        </div>
                        <div className="order-detail-row">
                          <span className="detail-label">Адрес доставки:</span>
                          <span className="detail-value">{order.delivery_address || '-'}</span>
                        </div>
                        {order.order_comment && (
                          <div className="order-detail-row">
                            <span className="detail-label">Комментарий:</span>
                            <span className="detail-value">{order.order_comment}</span>
                          </div>
                        )}
                      </div>

                      {order.products && order.products.length > 0 && (
                        <div className="order-products">
                          <h4>Товары в заказе:</h4>
                          <div className="products-list">
                            {order.products.map((product, index) => (
                              <div key={index} className="order-product-item">
                                {product.product_image && (
                                  <img 
                                    src={product.product_image} 
                                    alt={product.product_name}
                                    className="product-thumb"
                                    onError={(e) => { e.target.style.display = 'none'; }}
                                  />
                                )}
                                <div className="product-info">
                                  <div className="product-name">{product.product_name}</div>
                                  {product.category_title && (
                                    <div className="product-category">{product.category_title}</div>
                                  )}
                                  {product.manufacturer_title && (
                                    <div className="product-manufacturer">{product.manufacturer_title}</div>
                                  )}
                                </div>
                                <div className="product-quantity">x{product.quantity}</div>
                                <div className="product-price">
                                  {product.product_price ? 
                                    (parseFloat(product.product_price) * product.quantity).toFixed(2) : 
                                    '0.00'
                                  } ₽
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="order-total">
                        <strong>Итого: {parseFloat(order.total_cost || 0).toFixed(2)} ₽</strong>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          </div>
        )}

        <div className="danger-zone">
          <h3>Опасная зона</h3>
          <p>Удаление аккаунта приведет к безвозвратной потере всех ваших данных.</p>
          <button className="delete-account-btn" onClick={handleDeleteAccount}>
            Удалить аккаунт
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

