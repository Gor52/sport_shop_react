import React, { useState, useEffect, useMemo } from 'react';
import { useTheme } from '/src/contexts/ThemeContext';
import ProductCard from '/src/components/ProductCard';
import { getProducts } from '/src/api/products';
import { getCategories } from '/src/api/categories';
import { getManufacturers } from '/src/api/manufacturers';
import './ProductsPage.css';

// Страница каталога товаров
const ProductsPage = () => {
  const { theme } = useTheme();
  // Состояния для данных товаров, категорий и производителей
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [manufacturers, setManufacturers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Состояния для фильтров и сортировки
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedManufacturer, setSelectedManufacturer] = useState('');
  const [sortBy, setSortBy] = useState('default'); 

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [productsData, categoriesData, manufacturersData] = await Promise.all([
          getProducts(),
          getCategories(),
          getManufacturers()
        ]);
        setProducts(productsData);
        setCategories(categoriesData);
        setManufacturers(manufacturersData);
        setError(null);
      } catch (err) {
        setError(err.message);
        console.error('Ошибка при загрузке данных:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = [...products];

    if (selectedCategory) {
      filtered = filtered.filter(product => 
        product.category_title === selectedCategory
      );
    }

    if (selectedManufacturer) {
      filtered = filtered.filter(product => 
        product.manufacturer_title === selectedManufacturer
      );
    }

    if (sortBy === 'price-asc') {
      filtered.sort((a, b) => {
        const priceA = parseFloat(a.price) || 0;
        const priceB = parseFloat(b.price) || 0;
        return priceA - priceB;
      });
    } else if (sortBy === 'price-desc') {
      filtered.sort((a, b) => {
        const priceA = parseFloat(a.price) || 0;
        const priceB = parseFloat(b.price) || 0;
        return priceB - priceA;
      });
    }

    return filtered;
  }, [products, selectedCategory, selectedManufacturer, sortBy]);

  // Загрузка
  if (loading) {
    return (
      <div className={`products-page ${theme}`}>
        <h2>Спортивные товары</h2>
        <p className="page-subtitle">Широкий выбор качественной спортивной экипировки</p>
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div>Загрузка товаров...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`products-page ${theme}`}>
        <h2>Спортивные товары</h2>
        <p className="page-subtitle">Широкий выбор качественной спортивной экипировки</p>
        <div style={{ textAlign: 'center', padding: '3rem', color: 'red' }}>
          <div>Ошибка: {error}</div>
        </div>
      </div>
    );
  }

  // Функция для сброса всех фильтров и сортировки
  const handleResetFilters = () => {
    setSelectedCategory('');
    setSelectedManufacturer('');
    setSortBy('default');
  };

  return (
    <div className={`products-page ${theme}`}>
      <h2>Спортивные товары</h2>
      <p className="page-subtitle">Широкий выбор качественной спортивной экипировки</p>
      
      <div className="filters-container">
        <div className="filters-row">
          <div className="filter-group">
            <label htmlFor="category-filter">Категория:</label>
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="filter-select"
            >
              <option value="">Все категории</option>
              {categories.map(category => (
                <option key={category.id_category} value={category.title}>
                  {category.title}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="manufacturer-filter">Производитель:</label>
            <select
              id="manufacturer-filter"
              value={selectedManufacturer}
              onChange={(e) => setSelectedManufacturer(e.target.value)}
              className="filter-select"
            >
              <option value="">Все производители</option>
              {manufacturers.map(manufacturer => (
                <option key={manufacturer.id_manufacturer} value={manufacturer.title}>
                  {manufacturer.title}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="sort-filter">Сортировка:</label>
            <select
              id="sort-filter"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="filter-select"
            >
              <option value="default">По умолчанию</option>
              <option value="price-asc">Цена: по возрастанию</option>
              <option value="price-desc">Цена: по убыванию</option>
            </select>
          </div>

          {(selectedCategory || selectedManufacturer || sortBy !== 'default') && (
            <button 
              className="reset-filters-btn"
              onClick={handleResetFilters}
            >
              Сбросить фильтры
            </button>
          )}
        </div>
        
        <div className="products-count">
          Найдено товаров: {filteredAndSortedProducts.length}
        </div>
      </div>

      {filteredAndSortedProducts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div>Товары не найдены</div>
          {(selectedCategory || selectedManufacturer) && (
            <button 
              className="reset-filters-btn"
              onClick={handleResetFilters}
              style={{ marginTop: '1rem' }}
            >
              Сбросить фильтры
            </button>
          )}
        </div>
      ) : (
        <div className="products-grid">
          {filteredAndSortedProducts.map(product => (
            <ProductCard key={product.id_product} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductsPage;