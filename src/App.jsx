import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '/src/contexts/ThemeContext';
import { CartProvider } from '/src/contexts/CartContext';
import { AuthProvider } from '/src/contexts/AuthContext';
import Header from '/src/components/Header';
import ProtectedRoute from '/src/components/ProtectedRoute';
import AdminRoute from '/src/components/AdminRoute';
import Dashboard from '/src/pages/Dashboard';
import ProductsPage from '/src/pages/ProductsPage';
import CartPage from '/src/pages/CartPage';
import CheckoutPage from '/src/pages/CheckoutPage';
import OrderSuccessPage from '/src/pages/OrderSuccessPage';
import Login from '/src/pages/Login';
import Registration from '/src/pages/Registration';
import ProfilePage from '/src/pages/ProfilePage';
import AdminPanel from '/src/Admin_panel';
import { useTheme } from '/src/contexts/ThemeContext';
import './App.css';

// Основной компонент приложения, который использует контексты
// Отображает шапку и маршруты приложения
const AppContent = () => {
  const { theme } = useTheme();
  
  return (
    <div className={`app ${theme}`}>
      <Header />
      <main className="main-content">
        <Routes>
          <Route 
            path="/" 
            element={<Dashboard />}
          />
          <Route 
            path="/products" 
            element={<ProductsPage />}
          />
          <Route 
            path="/cart" 
            element={
              <ProtectedRoute>
                <CartPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/checkout" 
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/order-success" 
            element={
              <ProtectedRoute>
                <OrderSuccessPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin" 
            element={
              <AdminRoute>
                <AdminPanel />
              </AdminRoute>
            } 
          />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Registration />} />
        </Routes>
      </main>
    </div>
  );
};

// Корневой компонент приложения
// Оборачивает все приложение в провайдеры контекстов для управления состоянием
// и настраивает роутинг с помощью BrowserRouter
const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
      <CartProvider>
          <Router>
            <AppContent />
          </Router>
        </CartProvider>
        </AuthProvider>
    </ThemeProvider>
  );
};

export default App;