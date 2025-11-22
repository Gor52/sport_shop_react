import React, { useState, createContext, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';
import * as cartAPI from '/src/api/cart';

// Создаем контекст для управления корзиной покупок
const CartContext = createContext();

// Провайдер контекста корзины
// Управляет состоянием корзины, синхронизирует с сервером и вычисляет итоговые суммы
export const CartProvider = ({ children }) => {
  // Состояния для корзины и загрузки
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, isAuthenticated } = useAuth();

  // При изменении пользователя или статуса авторизации загружаем корзину с сервера
  useEffect(() => {
    const loadCart = async () => {
      if (!isAuthenticated || !user?.id) {
        setCart([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const cartData = await cartAPI.getCart(user.id);
        const formattedCart = cartData.map(item => ({
          id: item.product_id,
          id_product: item.product_id,
          name: item.product_name,
          product_name: item.product_name,
          image: item.product_image,
          product_image: item.product_image,
          price: parseFloat(item.price),
          quantity: item.quantity,
          total_price: parseFloat(item.total_price) || (parseFloat(item.price) * item.quantity)
        }));
        setCart(formattedCart);
      } catch (error) {
        console.error('Ошибка при загрузке корзины:', error);
        setCart([]);
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, [user?.id, isAuthenticated]);

  // Функция для добавления товара в корзину
  // Если товар уже есть в корзине, увеличивает его количество
  const addToCart = async (product) => {
    if (!isAuthenticated || !user?.id) {
      throw new Error('Для добавления товаров в корзину необходимо войти в систему');
    }

    const productId = product.id || product.id_product;
    const productPrice = parseFloat(product.price) || 0;
    
    const existingItem = cart.find(item => 
      (item.id === productId) || (item.id_product === productId)
    );

    try {
      if (existingItem) {
        const newQuantity = existingItem.quantity + 1;
        await cartAPI.updateCartItem(user.id, productId, newQuantity, productPrice);
        
        setCart(prevCart =>
          prevCart.map(item => {
            const itemId = item.id || item.id_product;
            if (itemId === productId) {
              return { ...item, quantity: newQuantity };
            }
            return item;
          })
        );
      } else {
        await cartAPI.addToCart(user.id, productId, 1, productPrice);
        
        setCart(prevCart => [...prevCart, {
          id: productId,
          id_product: productId,
          name: product.name || product.product_name,
          product_name: product.product_name || product.name,
          image: product.image || product.product_image,
          product_image: product.product_image || product.image,
          price: productPrice,
          quantity: 1
        }]);
      }
    } catch (error) {
      console.error('Ошибка при добавлении в корзину:', error);
      throw error;
    }
  };

  // Функция для удаления товара из корзины
  const removeFromCart = async (productId) => {
    if (!isAuthenticated || !user?.id) {
      return;
    }

    try {
      await cartAPI.removeFromCart(user.id, productId);
      setCart(prevCart => prevCart.filter(item => 
        (item.id !== productId) && (item.id_product !== productId)
      ));
    } catch (error) {
      console.error('Ошибка при удалении из корзины:', error);
      throw error;
    }
  };

  // Функция для обновления количества товара в корзине
  // Если количество становится 0 или меньше, товар удаляется из корзины
  const updateQuantity = async (productId, newQuantity) => {
    if (!isAuthenticated || !user?.id) {
      return;
    }

    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const item = cart.find(item => 
      (item.id === productId) || (item.id_product === productId)
    );

    if (!item) {
      return;
    }

    try {
      await cartAPI.updateCartItem(user.id, productId, newQuantity, item.price);
    
    setCart(prevCart =>
        prevCart.map(item => {
          const itemId = item.id || item.id_product;
          if (itemId === productId) {
            return { ...item, quantity: newQuantity };
          }
          return item;
        })
    );
    } catch (error) {
      console.error('Ошибка при обновлении количества:', error);
      throw error;
    }
  };

  // Функция для подсчета общего количества товаров в корзине
  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  // Функция для вычисления итоговой суммы с учетом персональной скидки пользователя
  const getTotalPrice = () => {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const personalDiscount = parseFloat(user?.personal_discount) || 0;
    
    if (personalDiscount > 0) {
      console.log('Персональная скидка:', personalDiscount, '%', 'Сумма до скидки:', subtotal);
    }
    
    if (personalDiscount > 0 && subtotal > 0) {
      const discountAmount = (subtotal * personalDiscount) / 100;
      const finalTotal = subtotal - discountAmount;
      console.log('Размер скидки:', discountAmount, 'Итоговая сумма:', finalTotal);
      return finalTotal;
    }
    
    return subtotal;
  };

  // Функция для вычисления суммы товаров без учета скидок
  const getSubtotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  // Функция для вычисления размера персональной скидки в денежном выражении
  const getDiscountAmount = () => {
    const subtotal = getSubtotal();
    const personalDiscount = parseFloat(user?.personal_discount) || 0;
    if (personalDiscount > 0 && subtotal > 0) {
      return (subtotal * personalDiscount) / 100;
    }
    return 0;
  };

  // Функция для полной очистки корзины
  const clearCart = async () => {
    if (!isAuthenticated || !user?.id) {
      setCart([]);
      return;
    }

    try {
      await cartAPI.clearCart(user.id);
    setCart([]);
    } catch (error) {
      console.error('Ошибка при очистке корзины:', error);
      throw error;
    }
  };

  return (
    <CartContext.Provider value={{
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      getTotalItems,
      getTotalPrice,
      getSubtotal,
      getDiscountAmount,
      clearCart,
      loading
    }}>
      {children}
    </CartContext.Provider>
  );
};

// Хук для использования контекста корзины в компонентах
// Проверяет, что компонент находится внутри CartProvider
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};