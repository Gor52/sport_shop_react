import { useEffect, useState } from 'react';
import { useTheme } from '/src/contexts/ThemeContext';
import { getPaymentTypes, createPaymentType, updatePaymentType, deletePaymentType } from '../api/payment-types';
import './ListComponents.css';

export default function PaymentTypesList() {
    const { theme } = useTheme();
    const [paymentTypes, setPaymentTypes] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingPaymentType, setEditingPaymentType] = useState(null);
    const [formData, setFormData] = useState({
        title: ''
    });

    const loadPaymentTypes = async () => {
        try {
            setLoading(true);
            const data = await getPaymentTypes();
            setPaymentTypes(data);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Ошибка при загрузке типов оплаты:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPaymentTypes();
    }, []);

    const handleRefresh = () => {
        loadPaymentTypes();
    };

    const handleAdd = () => {
        setEditingPaymentType(null);
        setFormData({ title: '' });
        setShowForm(true);
    };

    const handleEdit = (paymentType) => {
        setEditingPaymentType(paymentType);
        setFormData({ title: paymentType.title });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Вы уверены, что хотите удалить этот тип оплаты?')) {
            return;
        }
        try {
            await deletePaymentType(id);
            loadPaymentTypes();
        } catch (err) {
            alert('Ошибка при удалении типа оплаты: ' + err.message);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const submitData = {
                title: formData.title.trim()
            };
            
            if (!submitData.title) {
                alert('Название типа оплаты обязательно');
                return;
            }
            
            if (editingPaymentType) {
                await updatePaymentType(editingPaymentType.id_payment_type, submitData);
            } else {
                await createPaymentType(submitData);
            }
            setShowForm(false);
            loadPaymentTypes();
        } catch (err) {
            alert('Ошибка при сохранении типа оплаты: ' + err.message);
            console.error('Ошибка:', err);
        }
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingPaymentType(null);
    };

    if (loading) {
        return (
            <div className={`list-container ${theme}`}>
                <div className="list-loading">Загрузка типов оплаты...</div>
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

    if (!paymentTypes.length && !loading) {
        return (
            <div className={`list-container ${theme}`}>
                <div className="list-header">
                    <h2 className="list-title">Список типов оплаты (0)</h2>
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
                    <div>Типов оплаты не найдено</div>
                </div>
                {showForm && (
                    <div className={`list-modal ${theme}`}>
                        <div className={`list-modal-content ${theme}`}>
                            <div className="list-modal-header">
                                <h3 className="list-modal-title">
                                    {editingPaymentType ? 'Редактировать тип оплаты' : 'Добавить тип оплаты'}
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
                                        Название
                                    </label>
                                    <input
                                        type="text"
                                        className="list-form-input"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        required
                                        placeholder="Введите название типа оплаты"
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
                <h2 className="list-title">Список типов оплаты ({paymentTypes.length})</h2>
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
                                {editingPaymentType ? 'Редактировать тип оплаты' : 'Добавить тип оплаты'}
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
                                    Название
                                </label>
                                <input
                                    type="text"
                                    className="list-form-input"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                    placeholder="Введите название типа оплаты"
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
            
            <div className="list-items" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                {paymentTypes.map(paymentType => (
                    <div key={paymentType.id_payment_type} className={`list-item ${theme}`} style={{ textAlign: 'center' }}>
                        <div className="list-item-field">
                            <div className="list-item-value list-item-value-success" style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>
                            {paymentType.title}
                        </div>
                            <div className="list-item-value" style={{ fontSize: '0.875rem' }}>
                            ID типа: {paymentType.id_payment_type}
                            </div>
                        </div>
                        <div className="list-item-actions" style={{ justifyContent: 'center' }}>
                            <button
                                onClick={() => handleEdit(paymentType)}
                                className="list-item-btn list-item-btn-edit"
                            >
                                Редактировать
                            </button>
                            <button
                                onClick={() => handleDelete(paymentType.id_payment_type)}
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