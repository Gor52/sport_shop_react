import { useEffect, useState } from 'react';
import { useTheme } from '/src/contexts/ThemeContext';
import { getReviews } from '../api/reviews';
import './ListComponents.css';

export default function ReviewsList() {
    const { theme } = useTheme();
    const [reviews, setReviews] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadReviews = async () => {
        try {
            setLoading(true);
            const data = await getReviews();
            setReviews(data);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Ошибка при загрузке отзывов:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReviews();
    }, []);

    const handleRefresh = () => {
        loadReviews();
    };

    const renderStars = (rating) => {
        return '★'.repeat(rating) + '☆'.repeat(5 - rating);
    };

    const getRatingColor = (rating) => {
        if (rating >= 4) return '#28a745';
        if (rating >= 3) return '#ffc107';
        return '#dc3545';
    };

    if (loading) {
        return (
            <div className={`list-container ${theme}`}>
                <div className="list-loading">Загрузка отзывов...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={`list-container ${theme}`}>
                <div className="list-error">
                    <div>Ошибка: {error}</div>
                    <button 
                        onClick={handleRefresh}
                        className="list-btn list-btn-secondary"
                        style={{ marginTop: '1rem' }}
                    >
                        Попробовать снова
                    </button>
                </div>
            </div>
        );
    }

    if (!reviews.length) {
        return (
            <div className={`list-container ${theme}`}>
                <div className="list-empty">
                    <div>Отзывов не найдено</div>
                    <button 
                        onClick={handleRefresh}
                        className="list-btn list-btn-primary"
                        style={{ marginTop: '1rem' }}
                    >
                        Обновить
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className={`list-container ${theme}`}>
            <div className="list-header">
                <h2 className="list-title">Список отзывов ({reviews.length})</h2>
                <div className="list-header-actions">
                    <button 
                        onClick={handleRefresh}
                        className="list-btn list-btn-secondary"
                    >
                        Обновить
                    </button>
                </div>
            </div>
            
            <div className="list-items">
                {reviews.map(review => (
                    <div key={review.id_review} className={`list-item ${theme}`}>
                        <div className="list-item-review-header">
                            <div>
                                <div className="list-item-field">
                                    <strong className="list-item-label">Товар:</strong> 
                                    <span className="list-item-value list-item-value-primary">
                                        {review.product_name}
                                    </span>
                                </div>
                                <div className="list-item-field">
                                    <strong className="list-item-label">Пользователь:</strong> 
                                    <span className="list-item-value">
                                        {review.user_name}
                                    </span>
                                </div>
                            </div>
                            <div className="list-item-review-rating">
                                <div 
                                    className="list-item-rating-stars"
                                    style={{ 
                                        color: getRatingColor(review.rating)
                                    }}
                                >
                                    {renderStars(review.rating)}
                                </div>
                                <div className="list-item-review-date">
                                    {new Date(review.review_date).toLocaleDateString('ru-RU')}
                                </div>
                            </div>
                        </div>
                        
                        {review.comment && (
                            <div className="list-item-review-comment">
                                <strong>Комментарий:</strong> {review.comment}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}