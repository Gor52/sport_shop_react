import { useEffect, useState } from 'react';
import { useTheme } from '/src/contexts/ThemeContext';
import { getCartByUserId } from '../api/cart';
import { getUsers } from '../api/users';
import './ListComponents.css';

export default function CartList() {
    const { theme } = useTheme();
    const [cartItems, setCartItems] = useState([]);
    const [users, setUsers] = useState([]);
    const [selectedUserId, setSelectedUserId] = useState('');
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const loadUsers = async () => {
            try {
                const usersData = await getUsers();
                setUsers(usersData);
                if (usersData.length > 0 && !selectedUserId) {
                    setSelectedUserId(usersData[0].id_user);
                }
            } catch (err) {
                console.error('Ошибка при загрузке пользователей:', err);
            }
        };
        loadUsers();
    }, []);

    const loadCart = async (userId) => {
        if (!userId) {
            setCartItems([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const data = await getCartByUserId(userId);
            setCartItems(data);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Ошибка при загрузке корзины:', err);
            setCartItems([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (selectedUserId) {
            loadCart(selectedUserId);
        }
    }, [selectedUserId]);

    const calculateTotal = () => {
        return cartItems.reduce((total, item) => total + (parseFloat(item.price) * item.quantity), 0);
    };

    return (
        <div className={`list-container ${theme}`}>
            <div className="list-header">
                <h2 className="list-title">Корзины пользователей</h2>
                <div className="list-header-actions" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <label className="list-form-label" style={{ fontSize: '0.9rem' }}>Выберите пользователя:</label>
                        <select
                            className="list-form-select"
                            value={selectedUserId}
                            onChange={(e) => setSelectedUserId(e.target.value)}
                            style={{ minWidth: '200px' }}
                        >
                            <option value="">-- Выберите пользователя --</option>
                            {users.map(user => (
                                <option key={user.id_user} value={user.id_user}>
                                    {user.last_name} {user.first_name} {user.middle_name || ''} ({user.login})
                                </option>
                            ))}
                        </select>
                    </div>
                    {selectedUserId && (
                        <button 
                            onClick={() => loadCart(selectedUserId)}
                            className="list-btn list-btn-secondary"
                        >
                            Обновить
                        </button>
                    )}
                </div>
            </div>

            {!selectedUserId ? (
                <div className="list-empty">
                    Выберите пользователя для просмотра корзины
                </div>
            ) : loading ? (
                <div className="list-loading">Загрузка корзины...</div>
            ) : error ? (
                <div className="list-error">
                    <div>Ошибка: {error}</div>
                    <button 
                        onClick={() => loadCart(selectedUserId)}
                        className="list-btn list-btn-secondary"
                        style={{ marginTop: '1rem' }}
                    >
                        Попробовать снова
                    </button>
                </div>
            ) : !cartItems.length ? (
                <div className="list-empty">
                    <div>Корзина пользователя пуста</div>
                    <button 
                        onClick={() => loadCart(selectedUserId)}
                        className="list-btn list-btn-primary"
                        style={{ marginTop: '1rem' }}
                    >
                        Обновить
                    </button>
                </div>
            ) : (
                <>
                    <div className={`list-item ${theme}`} style={{ marginBottom: '1.5rem', padding: '1rem' }}>
                        <strong className="list-item-value">Корзина пользователя #{selectedUserId} ({cartItems.length} {cartItems.length === 1 ? 'товар' : 'товаров'})</strong>
                    </div>
                    
                    <div className="list-items" style={{ marginBottom: '1.5rem' }}>
                        {cartItems.map(item => (
                            <div key={item.id_cart_item} className={`list-item ${theme}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ flex: 1 }}>
                                    <div className="list-item-field">
                                        <strong className="list-item-label">Товар:</strong> 
                                        <span className="list-item-value list-item-value-primary">
                                            {item.product_name}
                                        </span>
                                    </div>
                                    <div className="list-item-field">
                                        <strong className="list-item-label">Цена за шт:</strong> 
                                        <span className="list-item-value list-item-value-success">
                                            {parseFloat(item.price).toFixed(2)} руб.
                                        </span>
                                    </div>
                                    <div className="list-item-field">
                                        <strong className="list-item-label">Количество:</strong> 
                                        <span className="list-item-value">
                                            {item.quantity} шт.
                                        </span>
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div className="list-item-value list-item-value-primary" style={{ fontSize: '1.125rem', fontWeight: '700' }}>
                                        {parseFloat(item.total_price || (item.price * item.quantity)).toFixed(2)} руб.
                                    </div>
                                    <div className="list-item-value" style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                                        Итого
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className={`list-item ${theme} list-item-total`} style={{ 
                        textAlign: 'center',
                        padding: '1.5rem'
                    }}>
                        <div className="list-item-value list-item-value-success" style={{ fontSize: '1.25rem', fontWeight: '700' }}>
                            Общая сумма: {calculateTotal().toFixed(2)} руб.
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}