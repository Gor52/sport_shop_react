import { useEffect, useState } from 'react';
import { useTheme } from '/src/contexts/ThemeContext';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../api/products';
import { getCategories } from '../api/categories';
import { getManufacturers } from '../api/manufacturers';
import './ListComponents.css';

export default function ProductsList() {
    const { theme } = useTheme();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [manufacturers, setManufacturers] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        product_name: '',
        price: 0,
        discount: 0,
        id_category: 1,
        id_manufacturer: 1,
        product_image: ''
    });

    const loadProducts = async () => {
        try {
            setLoading(true);
            const data = await getProducts();
            setProducts(data);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Ошибка при загрузке товаров:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
        loadCategories();
        loadManufacturers();
    }, []);

    const loadCategories = async () => {
        try {
            const data = await getCategories();
            setCategories(data);
        } catch (err) {
            console.error('Ошибка при загрузке категорий:', err);
        }
    };

    const loadManufacturers = async () => {
        try {
            const data = await getManufacturers();
            setManufacturers(data);
        } catch (err) {
            console.error('Ошибка при загрузке производителей:', err);
        }
    };

    const handleRefresh = () => {
        loadProducts();
    };

    const handleAdd = () => {
        setEditingProduct(null);
        setFormData({
            product_name: '',
            price: 0,
            discount: 0,
            id_category: categories[0]?.id_category || 1,
            id_manufacturer: manufacturers[0]?.id_manufacturer || 1,
            product_image: ''
        });
        setShowForm(true);
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            product_name: product.product_name,
            price: product.price,
            discount: product.discount,
            id_category: product.category_id || product.id_category,
            id_manufacturer: product.manufacturer_id || product.id_manufacturer,
            product_image: product.product_image || ''
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Вы уверены, что хотите удалить этот товар?')) {
            return;
        }
        try {
            await deleteProduct(id);
            loadProducts();
        } catch (err) {
            alert('Ошибка при удалении товара: ' + err.message);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const submitData = {
                product_name: formData.product_name.trim(),
                price: parseFloat(formData.price) || 0,
                discount: parseInt(formData.discount) || 0,
                category_id: parseInt(formData.id_category),
                manufacturer_id: parseInt(formData.id_manufacturer),
                product_image: formData.product_image.trim() || null
            };
            
            if (!submitData.product_name) {
                alert('Название товара обязательно');
                return;
            }
            if (!submitData.price || submitData.price <= 0) {
                alert('Цена должна быть больше 0');
                return;
            }
            if (!submitData.category_id) {
                alert('Выберите категорию');
                return;
            }
            if (!submitData.manufacturer_id) {
                alert('Выберите производителя');
                return;
            }
            
            if (editingProduct) {
                await updateProduct(editingProduct.id_product, submitData);
            } else {
                await createProduct(submitData);
            }
            setShowForm(false);
            loadProducts();
        } catch (err) {
            alert('Ошибка при сохранении товара: ' + err.message);
            console.error('Ошибка:', err);
        }
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingProduct(null);
    };

    if (loading) {
        return (
            <div className={`list-container ${theme}`}>
                <div className="list-loading">Загрузка товаров...</div>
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

    if (!products.length && !loading) {
        return (
            <div className={`list-container ${theme}`}>
                <div className="list-header">
                    <h2 className="list-title">Список товаров (0)</h2>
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
                    <div>Товаров не найдено</div>
                </div>
                {showForm && (
                    <div className={`list-modal ${theme}`}>
                        <div className={`list-modal-content ${theme}`}>
                            <div className="list-modal-header">
                                <h3 className="list-modal-title">
                                    {editingProduct ? 'Редактировать товар' : 'Добавить товар'}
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
                                        Название товара
                                    </label>
                                    <input
                                        type="text"
                                        className="list-form-input"
                                        value={formData.product_name}
                                        onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                                        required
                                        placeholder="Введите название товара"
                                    />
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label list-form-label-required">
                                        Цена
                                    </label>
                                    <input
                                        type="number"
                                        className="list-form-input"
                                        min="0"
                                        step="0.01"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                                        required
                                        placeholder="0.00"
                                    />
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label">
                                        Скидка (%)
                                    </label>
                                    <input
                                        type="number"
                                        className="list-form-input"
                                        min="0"
                                        max="100"
                                        value={formData.discount}
                                        onChange={(e) => setFormData({ ...formData, discount: parseInt(e.target.value) || 0 })}
                                        placeholder="0"
                                    />
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label list-form-label-required">
                                        Категория
                                    </label>
                                    <select
                                        className="list-form-select"
                                        value={formData.id_category}
                                        onChange={(e) => setFormData({ ...formData, id_category: parseInt(e.target.value) })}
                                        required
                                    >
                                        {categories.map(category => (
                                            <option key={category.id_category} value={category.id_category}>{category.title}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label list-form-label-required">
                                        Производитель
                                    </label>
                                    <select
                                        className="list-form-select"
                                        value={formData.id_manufacturer}
                                        onChange={(e) => setFormData({ ...formData, id_manufacturer: parseInt(e.target.value) })}
                                        required
                                    >
                                        {manufacturers.map(manufacturer => (
                                            <option key={manufacturer.id_manufacturer} value={manufacturer.id_manufacturer}>{manufacturer.title}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="list-form-group">
                                    <label className="list-form-label">
                                        Ссылка на изображение
                                    </label>
                                    <input
                                        type="url"
                                        className="list-form-input"
                                        value={formData.product_image}
                                        onChange={(e) => setFormData({ ...formData, product_image: e.target.value })}
                                        placeholder="https://example.com/image.jpg"
                                    />
                                {formData.product_image && (
                                    <div className="list-form-image-preview-container">
                                        <img 
                                            src={formData.product_image} 
                                            alt="Предпросмотр" 
                                            className="list-form-image-preview"
                                            onError={(e) => {
                                                e.target.style.display = 'none';
                                            }}
                                        />
                                    </div>
                                )}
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
                                        {editingProduct ? 'Сохранить' : 'Добавить'}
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
                <h2 className="list-title">Список товаров ({products.length})</h2>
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
                                {editingProduct ? 'Редактировать товар' : 'Добавить товар'}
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
                                    Название товара
                                </label>
                                <input
                                    type="text"
                                    className="list-form-input"
                                    value={formData.product_name}
                                    onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                                    required
                                    placeholder="Введите название товара"
                                />
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label list-form-label-required">
                                    Цена
                                </label>
                                <input
                                    type="number"
                                    className="list-form-input"
                                    min="0"
                                    step="0.01"
                                    value={formData.price}
                                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                                    required
                                    placeholder="0.00"
                                />
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label">
                                    Скидка (%)
                                </label>
                                <input
                                    type="number"
                                    className="list-form-input"
                                    min="0"
                                    max="100"
                                    value={formData.discount}
                                    onChange={(e) => setFormData({ ...formData, discount: parseInt(e.target.value) || 0 })}
                                    placeholder="0"
                                />
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label list-form-label-required">
                                    Категория
                                </label>
                                <select
                                    className="list-form-select"
                                    value={formData.id_category}
                                    onChange={(e) => setFormData({ ...formData, id_category: parseInt(e.target.value) })}
                                    required
                                >
                                    {categories.map(category => (
                                        <option key={category.id_category} value={category.id_category}>{category.title}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label list-form-label-required">
                                    Производитель
                                </label>
                                <select
                                    className="list-form-select"
                                    value={formData.id_manufacturer}
                                    onChange={(e) => setFormData({ ...formData, id_manufacturer: parseInt(e.target.value) })}
                                    required
                                >
                                    {manufacturers.map(manufacturer => (
                                        <option key={manufacturer.id_manufacturer} value={manufacturer.id_manufacturer}>{manufacturer.title}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="list-form-group">
                                <label className="list-form-label">
                                    Ссылка на изображение
                                </label>
                                <input
                                    type="url"
                                    className="list-form-input"
                                    value={formData.product_image}
                                    onChange={(e) => setFormData({ ...formData, product_image: e.target.value })}
                                    placeholder="https://example.com/image.jpg"
                                />
                                {formData.product_image && (
                                    <div className="list-form-image-preview-container">
                                        <img 
                                            src={formData.product_image} 
                                            alt="Предпросмотр" 
                                            className="list-form-image-preview"
                                            onError={(e) => {
                                                e.target.style.display = 'none';
                                            }}
                                        />
                                    </div>
                                )}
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
                                    {editingProduct ? 'Сохранить' : 'Добавить'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            
            <div className="list-items">
                {products.map(product => (
                    <div key={product.id_product} className={`list-item ${theme}`}>
                        {product.product_image && (
                            <div className="list-item-image-container">
                                <img 
                                    src={product.product_image} 
                                    alt={product.product_name}
                                    className="list-item-image"
                                    onError={(e) => {
                                        e.target.style.display = 'none';
                                    }}
                                />
                            </div>
                        )}
                        <div className="list-item-field">
                            <strong className="list-item-label">Название:</strong> 
                            <span className="list-item-value list-item-value-primary list-item-value-large">
                                {product.product_name}
                            </span>
                        </div>
                        <div className="list-item-field">
                            <strong className="list-item-label">Категория:</strong> 
                            <span className="list-item-value">{product.category_title}</span>
                        </div>
                        <div className="list-item-field">
                            <strong className="list-item-label">Производитель:</strong> 
                            <span className="list-item-value">{product.manufacturer_title}</span>
                        </div>
                        <div className="list-item-field">
                            <strong className="list-item-label">Цена:</strong> 
                            <span className="list-item-value list-item-value-success">
                                {product.price} руб.
                            </span>
                        </div>
                        <div className="list-item-field">
                            <strong className="list-item-label">Скидка:</strong> 
                            <span 
                                className="list-item-badge"
                                style={{ 
                                    backgroundColor: product.discount > 0 ? '#d4edda' : '#f8d7da',
                                    color: product.discount > 0 ? '#155724' : '#721c24'
                                }}
                            >
                                {product.discount}%
                            </span>
                        </div>
                        <div className="list-item-actions">
                            <button
                                onClick={() => handleEdit(product)}
                                className="list-item-btn list-item-btn-edit"
                            >
                                Редактировать
                            </button>
                            <button
                                onClick={() => handleDelete(product.id_product)}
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