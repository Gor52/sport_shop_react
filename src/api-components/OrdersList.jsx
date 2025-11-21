import { useEffect, useState } from 'react';
import { useTheme } from '/src/contexts/ThemeContext';
import { getOrders, createOrder, updateOrder, deleteOrder } from '../api/orders';
import { getUsers } from '../api/users';
import { getPaymentTypes } from '../api/payment-types';
import './ListComponents.css';

export default function OrdersList() {
    const { theme } = useTheme();
    const [orders, setOrders] = useState([]);
    const [users, setUsers] = useState([]);
    const [paymentTypes, setPaymentTypes] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingOrder, setEditingOrder] = useState(null);
    const [formData, setFormData] = useState({
        id_user: 1,
        order_date: new Date().toISOString().split('T')[0],
        id_payment_type: 1,
        delivery_address: '',
        order_status: 'новый',
        order_comment: '',
        total_cost: 0
    });

    const loadOrders = async () => {
        try {
            setLoading(true);
            const data = await getOrders();
            setOrders(data);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Ошибка при загрузке заказов:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOrders();
        loadUsers();
        loadPaymentTypes();
    }, []);

    const loadUsers = async () => {
        try {
            const data = await getUsers();
            setUsers(data);
        } catch (err) {
            console.error('Ошибка при загрузке пользователей:', err);
        }
    };

    const loadPaymentTypes = async () => {
        try {
            const data = await getPaymentTypes();
            setPaymentTypes(data);
        } catch (err) {
            console.error('Ошибка при загрузке типов оплаты:', err);
        }
    };

    const handleRefresh = () => {
        loadOrders();
    };

    const handleAdd = () => {
        setEditingOrder(null);
        setFormData({
            id_user: users[0]?.id_user || 1,
            order_date: new Date().toISOString().split('T')[0],
            id_payment_type: paymentTypes[0]?.id_payment_type || 1,
            delivery_address: '',
            order_status: 'новый',
            order_comment: '',
            total_cost: 0
        });
        setShowForm(true);
    };

    const handleEdit = (order) => {
        setEditingOrder(order);
        const orderDate = order.order_date ? new Date(order.order_date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
        setFormData({
            id_user: order.user_id || order.id_user,
            order_date: orderDate,
            id_payment_type: order.payment_type_id || order.id_payment_type,
            delivery_address: order.delivery_address || '',
            order_status: order.order_status || 'новый',
            order_comment: order.order_comment || '',
            total_cost: order.total_cost
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Вы уверены, что хотите удалить этот заказ?')) {
            return;
        }
        try {
            await deleteOrder(id);
            loadOrders();
        } catch (err) {
            alert('Ошибка при удалении заказа: ' + err.message);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const submitData = {
                user_id: parseInt(formData.id_user),
                payment_type_id: parseInt(formData.id_payment_type),
                order_date: formData.order_date || new Date().toISOString().split('T')[0],
                delivery_address: formData.delivery_address?.trim() || '',
                order_status: formData.order_status?.trim() || 'новый',
                order_comment: formData.order_comment?.trim() || null,
                total_cost: parseFloat(formData.total_cost) || 0
            };
            
            if (!submitData.user_id) {
                alert('Выберите пользователя');
                return;
            }
            if (!submitData.payment_type_id) {
                alert('Выберите тип оплаты');
                return;
            }
            if (!submitData.delivery_address) {
                alert('Адрес доставки обязателен');
                return;
            }
            if (!submitData.total_cost || submitData.total_cost <= 0) {
                alert('Общая стоимость должна быть больше 0');
                return;
            }
            
            if (editingOrder) {
                await updateOrder(editingOrder.id_order, submitData);
            } else {
                await createOrder(submitData);
            }
            setShowForm(false);
            loadOrders();
        } catch (err) {
            alert('Ошибка при сохранении заказа: ' + err.message);
            console.error('Ошибка:', err);
        }
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingOrder(null);
    };

    if (loading) {
        return (
            <div className={`list-container ${theme}`}>
                <div className="list-loading">Загрузка заказов...</div>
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

    if (!orders.length && !loading) {
        return (
            <div className={`list-container ${theme}`}>
                <div className="list-header">
                    <h2 className="list-title">Список заказов (0)</h2>
                    <div className="list-header-actions">
                        <button 
                            onClick={handleAdd}
                            className="list-btn list-btn-primary"
                        >
                            + Добавить
                        </button>
                <button 
                    onClick={handleRefresh}
                            className="list-btn list-btn-secondary"
                >
                    Обновить
                </button>
                    </div>
                </div>
                <div className="list-empty">
                    <div>Заказов не найдено</div>
                </div>
                {showForm && (
                    <div className={`list-modal ${theme}`}>
                        <div className={`list-modal-content ${theme}`}>
                            <div className="list-modal-header">
                                <h3 className="list-modal-title">
                                    {editingOrder ? 'Редактировать заказ' : 'Добавить заказ'}
                                </h3>
                                <button 
                                    className="list-modal-close"
                                    onClick={handleCancel}
                                    type="button"
                                >
                                    ×
                                </button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="list-form-group">
                                    <label className="list-form-label list-form-label-required">
                                        Пользователь
                                    </label>
                                    <select
                                        className="list-form-select"
                                        value={formData.id_user}
                                        onChange={(e) => setFormData({ ...formData, id_user: parseInt(e.target.value) })}
                                        required
                                    >
                                        {users.map(user => (
                                            <option key={user.id_user} value={user.id_user}>
                                                {user.last_name} {user.first_name} {user.middle_name || ''} ({user.login})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label list-form-label-required">
                                        Дата заказа
                                    </label>
                                    <input
                                        type="date"
                                        className="list-form-input"
                                        value={formData.order_date}
                                        onChange={(e) => setFormData({ ...formData, order_date: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label list-form-label-required">
                                        Тип оплаты
                                    </label>
                                    <select
                                        className="list-form-select"
                                        value={formData.id_payment_type}
                                        onChange={(e) => setFormData({ ...formData, id_payment_type: parseInt(e.target.value) })}
                                        required
                                    >
                                        {paymentTypes.map(paymentType => (
                                            <option key={paymentType.id_payment_type} value={paymentType.id_payment_type}>
                                                {paymentType.title}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label list-form-label-required">
                                        Адрес доставки
                                    </label>
                                    <textarea
                                        className="list-form-textarea"
                                        value={formData.delivery_address}
                                        onChange={(e) => setFormData({ ...formData, delivery_address: e.target.value })}
                                        required
                                        rows="3"
                                        placeholder="Введите адрес доставки"
                                    />
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label list-form-label-required">
                                        Статус заказа
                                    </label>
                                    <select
                                        className="list-form-select"
                                        value={formData.order_status}
                                        onChange={(e) => setFormData({ ...formData, order_status: e.target.value })}
                                        required
                                    >
                                        <option value="новый">Новый</option>
                                        <option value="в обработке">В обработке</option>
                                        <option value="отправлен">Отправлен</option>
                                        <option value="доставлен">Доставлен</option>
                                        <option value="отменен">Отменен</option>
                                    </select>
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label">
                                        Комментарий к заказу
                                    </label>
                                    <textarea
                                        className="list-form-textarea"
                                        value={formData.order_comment}
                                        onChange={(e) => setFormData({ ...formData, order_comment: e.target.value })}
                                        rows="3"
                                        placeholder="Введите комментарий (необязательно)"
                                    />
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label list-form-label-required">
                                        Общая стоимость
                                    </label>
                                    <input
                                        type="number"
                                        className="list-form-input"
                                        min="0"
                                        step="0.01"
                                        value={formData.total_cost}
                                        onChange={(e) => setFormData({ ...formData, total_cost: parseFloat(e.target.value) || 0 })}
                                        required
                                    />
                                </div>
                                <div className="list-form-actions">
                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        className="list-form-btn list-form-btn-secondary"
                                    >
                                        Отмена
                                    </button>
                                    <button
                                        type="submit"
                                        className="list-form-btn list-form-btn-primary"
                                    >
                                        Сохранить
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className={`list-container ${theme}`}>
            <div className="list-header">
                <h2 className="list-title">Список заказов ({orders.length})</h2>
                <div className="list-header-actions">
                    <button 
                        onClick={handleAdd}
                        className="list-btn list-btn-primary"
                    >
                        + Добавить
                    </button>
                <button 
                    onClick={handleRefresh}
                        className="list-btn list-btn-secondary"
                >
                    Обновить
                </button>
            </div>
            </div>

            {showForm && (
                <div className={`list-modal ${theme}`}>
                    <div className={`list-modal-content ${theme}`}>
                        <div className="list-modal-header">
                            <h3 className="list-modal-title">
                                {editingOrder ? 'Редактировать заказ' : 'Добавить заказ'}
                            </h3>
                            <button 
                                className="list-modal-close"
                                onClick={handleCancel}
                                type="button"
                            >
                                ×
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="list-form-group">
                                <label className="list-form-label list-form-label-required">
                                    Пользователь
                                </label>
                                <select
                                    className="list-form-select"
                                    value={formData.id_user}
                                    onChange={(e) => setFormData({ ...formData, id_user: parseInt(e.target.value) })}
                                    required
                                >
                                    {users.map(user => (
                                        <option key={user.id_user} value={user.id_user}>
                                            {user.last_name} {user.first_name} {user.middle_name || ''} ({user.login})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label list-form-label-required">
                                    Дата заказа
                                </label>
                                <input
                                    type="date"
                                    className="list-form-input"
                                    value={formData.order_date}
                                    onChange={(e) => setFormData({ ...formData, order_date: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label list-form-label-required">
                                    Тип оплаты
                                </label>
                                <select
                                    className="list-form-select"
                                    value={formData.id_payment_type}
                                    onChange={(e) => setFormData({ ...formData, id_payment_type: parseInt(e.target.value) })}
                                    required
                                >
                                    {paymentTypes.map(paymentType => (
                                        <option key={paymentType.id_payment_type} value={paymentType.id_payment_type}>
                                            {paymentType.title}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label list-form-label-required">
                                    Адрес доставки
                                </label>
                                <textarea
                                    className="list-form-textarea"
                                    value={formData.delivery_address}
                                    onChange={(e) => setFormData({ ...formData, delivery_address: e.target.value })}
                                    required
                                    rows="3"
                                    placeholder="Введите адрес доставки"
                                />
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label list-form-label-required">
                                    Статус заказа
                                </label>
                                <select
                                    className="list-form-select"
                                    value={formData.order_status}
                                    onChange={(e) => setFormData({ ...formData, order_status: e.target.value })}
                                    required
                                >
                                    <option value="новый">Новый</option>
                                    <option value="в обработке">В обработке</option>
                                    <option value="отправлен">Отправлен</option>
                                    <option value="доставлен">Доставлен</option>
                                    <option value="отменен">Отменен</option>
                                </select>
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label">
                                    Комментарий к заказу
                                </label>
                                <textarea
                                    className="list-form-textarea"
                                    value={formData.order_comment}
                                    onChange={(e) => setFormData({ ...formData, order_comment: e.target.value })}
                                    rows="3"
                                    placeholder="Введите комментарий (необязательно)"
                                />
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label list-form-label-required">
                                    Общая стоимость
                                </label>
                                <input
                                    type="number"
                                    className="list-form-input"
                                    min="0"
                                    step="0.01"
                                    value={formData.total_cost}
                                    onChange={(e) => setFormData({ ...formData, total_cost: parseFloat(e.target.value) || 0 })}
                                    required
                                />
                            </div>
                            <div className="list-form-actions">
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    className="list-form-btn list-form-btn-secondary"
                                >
                                    Отмена
                                </button>
                                <button
                                    type="submit"
                                    className="list-form-btn list-form-btn-primary"
                                >
                                    Сохранить
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            
            <div className="list-items">
                {orders.map(order => (
                    <div key={order.id_order} className={`list-item ${theme}`}>
                        <div className="list-item-field">
                            <strong className="list-item-label">Заказ #:</strong> 
                            <span className="list-item-value list-item-value-primary">{order.id_order}</span>
                        </div>
                        <div className="list-item-field">
                            <strong className="list-item-label">Пользователь:</strong> 
                            <span className="list-item-value">{order.user_name}</span>
                        </div>
                        <div className="list-item-field">
                            <strong className="list-item-label">Дата заказа:</strong> 
                            <span className="list-item-value">
                                {new Date(order.order_date).toLocaleDateString('ru-RU')}
                            </span>
                        </div>
                        <div className="list-item-field">
                            <strong className="list-item-label">Тип оплаты:</strong> 
                            <span className="list-item-value">{order.payment_type_title}</span>
                        </div>
                        <div className="list-item-field">
                            <strong className="list-item-label">Адрес доставки:</strong> 
                            <span className="list-item-value">{order.delivery_address || 'Не указан'}</span>
                        </div>
                        <div className="list-item-field">
                            <strong className="list-item-label">Статус заказа:</strong> 
                            <span 
                                className="list-item-badge"
                                style={{ 
                                    backgroundColor: order.order_status === 'доставлен' ? '#d4edda' : 
                                                    order.order_status === 'отменен' ? '#f8d7da' : 
                                                    order.order_status === 'отправлен' ? '#d1ecf1' : '#fff3cd',
                                    color: order.order_status === 'доставлен' ? '#155724' : 
                                           order.order_status === 'отменен' ? '#721c24' : 
                                           order.order_status === 'отправлен' ? '#0c5460' : '#856404'
                                }}
                            >
                                {order.order_status || 'новый'}
                            </span>
                        </div>
                        {order.order_comment && (
                            <div className="list-item-field">
                                <strong className="list-item-label">Комментарий:</strong> 
                                <span className="list-item-value list-item-value-italic">{order.order_comment}</span>
                            </div>
                        )}
                        <div className="list-item-field">
                            <strong className="list-item-label">Общая стоимость:</strong> 
                            <span className="list-item-badge list-item-badge-success">
                                {order.total_cost} руб.
                            </span>
                        </div>
                        <div className="list-item-actions">
                            <button
                                onClick={() => handleEdit(order)}
                                className="list-item-btn list-item-btn-edit"
                            >
                                Редактировать
                            </button>
                            <button
                                onClick={() => handleDelete(order.id_order)}
                                className="list-item-btn list-item-btn-delete"
                            >
                                Удалить
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}