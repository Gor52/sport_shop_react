import { useEffect, useState } from 'react';
import { useTheme } from '/src/contexts/ThemeContext';
import { getManufacturers, createManufacturer, updateManufacturer, deleteManufacturer } from '../api/manufacturers';
import './ListComponents.css';

export default function ManufacturersList() {
    const { theme } = useTheme();
    const [manufacturers, setManufacturers] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingManufacturer, setEditingManufacturer] = useState(null);
    const [formData, setFormData] = useState({
        title: ''
    });

    const loadManufacturers = async () => {
        try {
            setLoading(true);
            const data = await getManufacturers();
            setManufacturers(data);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Ошибка при загрузке производителей:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadManufacturers();
    }, []);

    const handleRefresh = () => {
        loadManufacturers();
    };

    const handleAdd = () => {
        setEditingManufacturer(null);
        setFormData({ title: '' });
        setShowForm(true);
    };

    const handleEdit = (manufacturer) => {
        setEditingManufacturer(manufacturer);
        setFormData({ title: manufacturer.title });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Вы уверены, что хотите удалить этого производителя?')) {
            return;
        }
        try {
            await deleteManufacturer(id);
            loadManufacturers();
        } catch (err) {
            alert('Ошибка при удалении производителя: ' + err.message);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const submitData = {
                title: formData.title.trim()
            };
            
            if (!submitData.title) {
                alert('Название производителя обязательно');
                return;
            }
            
            if (editingManufacturer) {
                await updateManufacturer(editingManufacturer.id_manufacturer, submitData);
            } else {
                await createManufacturer(submitData);
            }
            setShowForm(false);
            loadManufacturers();
        } catch (err) {
            alert('Ошибка при сохранении производителя: ' + err.message);
            console.error('Ошибка:', err);
        }
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingManufacturer(null);
    };

    if (loading) {
        return (
            <div className={`list-container ${theme}`}>
                <div className="list-loading">Загрузка производителей...</div>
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

    if (!manufacturers.length && !loading) {
        return (
            <div className={`list-container ${theme}`}>
                <div className="list-header">
                    <h2 className="list-title">Список производителей (0)</h2>
                    <div className="list-actions">
                        <button 
                            onClick={handleAdd}
                            className="list-btn list-btn-primary"
                        >
                            + Добавить
                        </button>
                <button 
                    onClick={handleRefresh}
                            className="list-btn list-btn-default"
                >
                    Обновить
                </button>
                    </div>
                </div>
                <div className="list-empty">
                    <div>Производителей не найдено</div>
                </div>
                {showForm && (
                    <div className={`list-modal ${theme}`}>
                        <div className={`list-modal-content ${theme}`}>
                            <div className="list-modal-header">
                                <h3 className="list-modal-title">
                                    {editingManufacturer ? 'Редактировать производителя' : 'Добавить производителя'}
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
                                        placeholder="Введите название производителя"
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
                                        {editingManufacturer ? 'Сохранить' : 'Добавить'}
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
                <h2 className="list-title">Список производителей ({manufacturers.length})</h2>
                <div className="list-actions">
                    <button 
                        onClick={handleAdd}
                        className="list-btn list-btn-primary"
                    >
                        + Добавить
                    </button>
                <button 
                    onClick={handleRefresh}
                        className="list-btn list-btn-default"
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
                                {editingManufacturer ? 'Редактировать производителя' : 'Добавить производителя'}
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
                                    placeholder="Введите название производителя"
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
                                    {editingManufacturer ? 'Сохранить' : 'Добавить'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            
            <div className="list-items">
                {manufacturers.map(manufacturer => (
                    <div key={manufacturer.id_manufacturer} className={`list-item ${theme}`}>
                        <div className="list-item-field">
                            <strong className="list-item-label">Название:</strong> 
                            <span className="list-item-value list-item-value-primary">
                            {manufacturer.title}
                            </span>
                        </div>
                        <div className="list-item-actions">
                            <button
                                onClick={() => handleEdit(manufacturer)}
                                className="list-item-btn list-item-btn-edit"
                            >
                                Редактировать
                            </button>
                            <button
                                onClick={() => handleDelete(manufacturer.id_manufacturer)}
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