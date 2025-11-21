import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '/src/contexts/CartContext';
import { useTheme } from '/src/contexts/ThemeContext';
import { useAuth } from '/src/contexts/AuthContext';
import ProductReviews from './ProductReviews';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { theme } = useTheme();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [showReviews, setShowReviews] = useState(false);
  
  const isAdmin = user?.role_title === 'admin' || user?.role === 'admin';

  const productData = {
    id: product.id_product,
    name: product.product_name,
    price: parseFloat(product.price) || 0,
    discount: parseInt(product.discount) || 0,
    category: product.category_title || 'Без категории',
    manufacturer: product.manufacturer_title || 'Без производителя',
    image: product.product_image || 'https://via.placeholder.com/400?text=No+Image',
    id_product: product.id_product,
    product_name: product.product_name,
    product_image: product.product_image
  };

  const originalPrice = productData.price;
  const productDiscountAmount = (originalPrice * productData.discount) / 100;
  const priceAfterProductDiscount = originalPrice - productDiscountAmount;
  
  const personalDiscount = parseFloat(user?.personal_discount) || 0;
  let finalPrice = priceAfterProductDiscount;
  if (personalDiscount > 0) {
    const personalDiscountAmount = (priceAfterProductDiscount * personalDiscount) / 100;
    finalPrice = priceAfterProductDiscount - personalDiscountAmount;
  }

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      const currentPath = window.location.pathname;
      navigate('/login', { state: { from: currentPath, message: 'Для добавления товаров в корзину необходимо войти в систему' } });
      return;
    }
    
    if (isAdmin) {
      return;
    }
    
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
          <button className="add-to-cart-btn" onClick={handleAddToCart}>
              В корзину
            </button>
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