import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '/src/contexts/CartContext';
import { useTheme } from '/src/contexts/ThemeContext';
import { useAuth } from '/src/contexts/AuthContext';
import ProductReviews from './ProductReviews';
import './ProductCard.css';

// Компонент карточки товара, отображает информацию о продукте
// и позволяет добавлять его в корзину, а также просматривать отзывы
const ProductCard = ({ product }) => {
  // Получаем функции и данные из контекстов для работы с корзиной, темой и авторизацией
  const { addToCart } = useCart();
  const { theme } = useTheme();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  // Состояние для отображения/скрытия блока отзывов
  const [showReviews, setShowReviews] = useState(false);
  
  // Проверка, является ли текущий пользователь администратором
  const isAdmin = user?.role_title === 'admin' || user?.role === 'admin';

  const productData = {
    id: product.id_product,
    name: product.product_name,
    price: parseFloat(product.price) || 0,
    discount: parseInt(product.discount) || 0,
    category: product.category_title || 'Без категории',
    manufacturer: product.manufacturer_title || 'Без производителя',
    image: product.product_image || 'https://via.placeholder.com/400?text=No+Image',
    description: product.description || product.product_description || '',
    duration: product.duration || null,
    id_product: product.id_product,
    product_name: product.product_name,
    product_image: product.product_image
  };

  // Сначала применение скидки товара, затем персональной скидки пользователя
  const originalPrice = productData.price;
  const productDiscountAmount = (originalPrice * productData.discount) / 100;
  const priceAfterProductDiscount = originalPrice - productDiscountAmount;
  
  // Получаение персональной скидки пользователя, если она есть
  const personalDiscount = parseFloat(user?.personal_discount) || 0;
  let finalPrice = priceAfterProductDiscount;
  // Применяем персональную скидку к цене после скидки товара
  if (personalDiscount > 0) {
    const personalDiscountAmount = (priceAfterProductDiscount * personalDiscount) / 100;
    finalPrice = priceAfterProductDiscount - personalDiscountAmount;
  }

  // Обработчик добавления товара в корзину
  const handleAddToCart = () => {
    // Если пользователь не авторизован, перенаправляем на страницу входа
    if (!isAuthenticated) {
      const currentPath = window.location.pathname;
      navigate('/login', { state: { from: currentPath, message: 'Для добавления товаров в корзину необходимо войти в систему' } });
      return;
    }
    
    // Администраторы не могут добавлять товары в корзину
    if (isAdmin) {
      return;
    }
    
    // Добавление товара в корзину с ценой после скидки товара
    addToCart({
      ...productData,
      price: priceAfterProductDiscount 
    });
  };

  return (
    <div className={`product-card ${theme}`}>
      <div className="product-image">
        <img 
          src={productData.image} 
          alt={productData.name}
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400?text=No+Image';
          }}
        />
        {productData.discount > 0 && (
          <div className="product-discount-badge">
            -{productData.discount}%
          </div>
        )}
      </div>
      <div className="product-info">
        <div className="product-meta">
          <span className="product-category">{productData.category}</span>
          <span className="product-manufacturer">{productData.manufacturer}</span>
        </div>
        <h3 className="product-name">{productData.name}</h3>
        {productData.description && (
          <p className="product-description">{productData.description}</p>
        )}
        {productData.duration && (
          <p className="product-duration">Длительность: {productData.duration}</p>
        )}
        <div className="product-price-section">
          <div className="product-price-container">
            {(productData.discount > 0 || personalDiscount > 0) ? (
              <>
                <p className="product-price-old">{originalPrice.toFixed(2)} ₽</p>
                <p className="product-price">{finalPrice.toFixed(2)} ₽</p>
                {(productData.discount > 0 || personalDiscount > 0) && (
                  <p className="product-discount-info">
                    {productData.discount > 0 && `Скидка товара: -${productData.discount}%`}
                    {productData.discount > 0 && personalDiscount > 0 && ' + '}
                    {personalDiscount > 0 && `Ваша скидка: -${personalDiscount}%`}
                  </p>
                )}
              </>
            ) : (
              <p className="product-price">{originalPrice.toFixed(2)} ₽</p>
            )}
          </div>
          {!isAdmin ? (
          <button className="add-to-cart-btn" onClick={handleAddToCart}>В корзину</button>
          ) : (
            <div className="admin-notice">
              <span>Администратор не может добавлять товары в корзину</span>
            </div>
          )}
        </div>
        <button 
          className="reviews-btn"
          onClick={() => setShowReviews(!showReviews)}
        >
          {showReviews ? 'Скрыть отзывы' : 'Отзывы'}
          </button>
        </div>
      
      {showReviews && (
        <div className="reviews-modal">
          <ProductReviews productId={product.id_product} />
      </div>
      )}
    </div>
  );
};

export default ProductCard;