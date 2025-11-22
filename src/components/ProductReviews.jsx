import React, { useState, useEffect } from 'react';
import { useAuth } from '/src/contexts/AuthContext';
import { useTheme } from '/src/contexts/ThemeContext';
import { getReviewsByProductId, createReview } from '/src/api/reviews';
import './ProductReviews.css';

// Компонент для отображения и добавления отзывов о товаре
const ProductReviews = ({ productId }) => {
  // Получаем данные пользователя и темы из контекстов
  const { user, isAuthenticated } = useAuth();
  const { theme } = useTheme();
  // Состояния для управления отзывами
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  // Данные формы для нового отзыва
  const [formData, setFormData] = useState({
    rating: 5,
    comment: ''
  });
  const [submitting, setSubmitting] = useState(false);

  // Проверка на то, может ли пользователь оставлять отзывы 
  const canWriteReview = isAuthenticated && user?.role_title === 'user';

  // Загружаем отзывы при монтировании компонента или изменении productId
  useEffect(() => {
    loadReviews();
  }, [productId]);

  // Функция для загрузки отзывов о товаре с сервера
  const loadReviews = async () => {
    try {
      setLoading(true);
      const data = await getReviewsByProductId(productId);
      setReviews(data);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Ошибка при загрузке отзывов:', err);
    } finally {
      setLoading(false);
    }
  };

  // Обработчик изменения полей формы
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Обработчик изменения оценки товара
  const handleRatingChange = (rating) => {
    setFormData({
      ...formData,
      rating: parseInt(rating)
    });
  };

  // Обработчик отправки формы с новым отзывом
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!canWriteReview) {
      setError('Только пользователи могут оставлять отзывы');
      return;
    }

    if (!formData.rating || formData.rating < 1 || formData.rating > 5) {
      setError('Выберите оценку от 1 до 5');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      
      await createReview({
        product_id: productId,
        user_id: user.id,
        rating: parseInt(formData.rating),
        comment: formData.comment.trim() || null
      });

      setFormData({ rating: 5, comment: '' });
      setShowForm(false);
      await loadReviews();
    } catch (err) {
      setError(err.message || 'Ошибка при добавлении отзыва');
      console.error('Ошибка при добавлении отзыва:', err);
    } finally {
      setSubmitting(false);
    }
  };

  // Вычисление среднего рейтинга всех отзывов
  const calculateAverageRating = () => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / reviews.length).toFixed(1);
  };

  // Функция для отображения рейтинга в виде звездочек
  const renderStars = (rating) => {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  if (loading) {
    return (
      <div className={`product-reviews ${theme}`}>
        <div className="reviews-loading">Загрузка отзывов...</div>
      </div>
    );
  }

  return (
    <div className={`product-reviews ${theme}`}>
      <div className="reviews-header">
        <h3>Отзывы</h3>
        {reviews.length > 0 && (
          <div className="average-rating">
            <span className="rating-value">{calculateAverageRating()}</span>
            <span className="rating-stars">{renderStars(Math.round(calculateAverageRating()))}</span>
            <span className="rating-count">({reviews.length} {reviews.length === 1 ? 'отзыв' : 'отзывов'})</span>
          </div>
        )}
      </div>

      {canWriteReview && (
        <div className="add-review-section">
          {!showForm ? (
            <button 
              className="add-review-btn"
              onClick={() => setShowForm(true)}
            >
              Написать отзыв
            </button>
          ) : (
            <form className="review-form" onSubmit={handleSubmit}>
              {error && <div className="review-error">{error}</div>}
              
              <div className="form-group">
                <label>Оценка *</label>
                <div className="rating-selector">
                  {[1, 2, 3, 4, 5].map(rating => (
                    <button
                      key={rating}
                      type="button"
                      className={`rating-btn ${formData.rating === rating ? 'active' : ''}`}
                      onClick={() => handleRatingChange(rating)}
                    >
                      <span>{rating}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="comment">Комментарий</label>
                <textarea
                  id="comment"
                  name="comment"
                  value={formData.comment}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Оставьте ваш отзыв о товаре (необязательно)"
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setShowForm(false);
                    setFormData({ rating: 5, comment: '' });
                    setError(null);
                  }}
                  disabled={submitting}
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="submit-btn"
                  disabled={submitting}
                >
                  {submitting ? 'Отправка...' : 'Отправить отзыв'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {reviews.length === 0 ? (
        <div className="no-reviews">
          {canWriteReview ? 'Пока нет отзывов. Будьте первым!' : 'Пока нет отзывов.'}
        </div>
      ) : (
        <div className="reviews-list">
          {reviews.map(review => (
            <div key={review.id_review} className="review-item">
              <div className="review-header">
                <div className="review-author">
                  <strong>{review.user_name || 'Анонимный пользователь'}</strong>
                </div>
                <div className="review-rating">
                  {renderStars(review.rating)}
                </div>
                <div className="review-date">
                  {new Date(review.review_date).toLocaleDateString('ru-RU')}
                </div>
              </div>
              {review.comment && (
                <div className="review-comment">{review.comment}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductReviews;

