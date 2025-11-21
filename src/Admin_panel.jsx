import React, { useState } from 'react';
import { useTheme } from '/src/contexts/ThemeContext';
import UsersList from './api-components/UsersList';
import ProductsList from './api-components/ProductsList';
import OrdersList from './api-components/OrdersList';
import ManufacturersList from './api-components/ManufacturersList';
import CategoriesList from './api-components/CategoriesList';
import UserRolesList from './api-components/UserRolesList';
import PaymentTypesList from './api-components/PaymentTypesList';
import CartList from './api-components/CartList';
import ReviewsList from './api-components/ReviewsList';
import './Admin_panel.css';

const components = {
  users: { name: 'Пользователи', component: UsersList },
  products: { name: 'Товары', component: ProductsList },
  orders: { name: 'Заказы', component: OrdersList },
  manufacturers: { name: 'Производители', component: ManufacturersList },
  categories: { name: 'Категории', component: CategoriesList },
  roles: { name: 'Роли', component: UserRolesList },
  paymentTypes: { name: 'Типы оплаты', component: PaymentTypesList },
  cart: { name: 'Корзина', component: CartList },
  reviews: { name: 'Отзывы', component: ReviewsList }
};

function AdminPanel() {
  const [currentView, setCurrentView] = useState('users');
  const { theme } = useTheme();

  const CurrentComponent = components[currentView].component;

  return (
    <div className={`admin-panel ${theme}`}>
      <nav className="admin-nav">
        <div className="admin-nav-content">
          <h1 className="admin-nav-title">
            Панель управления
          </h1>
          <div className="admin-nav-buttons">
          {Object.entries(components).map(([key, { name }]) => (
            <button
              key={key}
              onClick={() => setCurrentView(key)}
                className={`admin-nav-btn ${currentView === key ? 'active' : ''}`}
            >
                <span>{name}</span>
            </button>
          ))}
          </div>
        </div>
      </nav>

      <main className="admin-main">
        <CurrentComponent />
      </main>
    </div>
  );
}

export default AdminPanel;