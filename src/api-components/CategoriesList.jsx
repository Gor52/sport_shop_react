import { useEffect, useState } from 'react';
import { useTheme } from '/src/contexts/ThemeContext';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../api/categories';
import './ListComponents.css';

export default function CategoriesList() {
    const { theme } = useTheme();
    const [categories, setCategories] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [formData, setFormData] = useState({
        title: ''
    });

    const loadCategories = async () => {
        try {
            setLoading(true);
            const data = await getCategories();
            setCategories(data);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Ошибка при загрузке категорий:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCategories();
    }, []);

    const handleRefresh = () => {
        loadCategories();
    };

    const handleAdd = () => {
        setEditingCategory(null);
        setFormData({ title: '' });
        setShowForm(true);
    };

    const handleEdit = (category) => {
        setEditingCategory(category);
        setFormData({ title: category.title });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Вы уверены, что хотите удалить эту категорию?')) {
            return;
        }
        try {
            await deleteCategory(id);
            loadCategories();
        } catch (err) {
            alert('Ошибка при удалении категории: ' + err.message);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const submitData = {
                title: formData.title.trim()
            };
            
            if (!submitData.title) {
                alert('Название категории обязательно');
                return;
            }
            
            if (editingCategory) {
                await updateCategory(editingCategory.id_category, submitData);
            } else {
                await createCategory(submitData);
            }
            setShowForm(false);
            loadCategories();
        } catch (err) {
            alert('Ошибка при сохранении категории: ' + err.message);
            console.error('Ошибка:', err);
        }
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingCategory(null);
    };

    if (loading) {
        return (
            <div className={`list-container ${theme}`}>
                <div className="list-loading">Загрузка категорий...</div>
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

    if (!categories.length && !loading) {
        return (
            <div className={`list-container ${theme}`}>
                <div className="list-header">
                    <h2 className="list-title">Список категорий (0)</h2>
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
                    <div>Категорий не найдено</div>
                </div>
                {showForm && (
                    <div className={`list-modal ${theme}`}>
                        <div className={`list-modal-content ${theme}`}>
                            <div className="list-modal-header">
                                <h3 className="list-modal-title">
                                    {editingCategory ? 'Редактировать категорию' : 'Добавить категорию'}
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
                                        placeholder="Введите название категории"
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
                                        {editingCategory ? 'Сохранить' : 'Добавить'}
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
                <h2 className="list-title">Список категорий ({categories.length})</h2>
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
                                {editingCategory ? 'Редактировать категорию' : 'Добавить категорию'}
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
                                    placeholder="Введите название категории"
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
                                    {editingCategory ? 'Сохранить' : 'Добавить'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            
            <div className="list-items">
                {categories.map(category => (
                    <div key={category.id_category} className={`list-item ${theme}`}>
                        <div className="list-item-field">
                            <strong className="list-item-label">Название:</strong> 
                            <span className="list-item-value list-item-value-primary">
                                {category.title}
                            </span>
                        </div>
                        <div className="list-item-actions">
                            <button
                                onClick={() => handleEdit(category)}
                                className="list-item-btn list-item-btn-edit"
                            >
                                Редактировать
                            </button>
                            <button
                                onClick={() => handleDelete(category.id_category)}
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

