// Базовый URL для API корзины
const API_URL = 'http://localhost:3001/api/cart';

// Функция для получения корзины пользователя с сервера
export async function getCart(userId) {
    const response = await fetch(`${API_URL}/${userId}`);
    if (!response.ok) {
        throw new Error('Ошибка при получении корзины');
    }
    return await response.json();
}

// Альтернативное название для функции getCart
export const getCartByUserId = getCart;

// Функция для добавления товара в корзину на сервере
export async function addToCart(userId, productId, quantity, price) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            user_id: userId,
            product_id: productId,
            quantity: quantity,
            price: price
        }),
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Ошибка при добавлении в корзину');
    }
    return await response.json();
}

// Функция для обновления количества товара в корзине на сервере
export async function updateCartItem(userId, productId, quantity, price) {
    const response = await fetch(`${API_URL}/${userId}/${productId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            quantity: quantity,
            price: price
        }),
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Ошибка при обновлении корзины');
    }
    return await response.json();
}

// Функция для удаления товара из корзины на сервере
export async function removeFromCart(userId, productId) {
    const response = await fetch(`${API_URL}/${userId}/${productId}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Ошибка при удалении из корзины');
    }
    return await response.json();
}

// Функция для полной очистки корзины пользователя на сервере
export async function clearCart(userId) {
    const response = await fetch(`${API_URL}/${userId}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Ошибка при очистке корзины');
    }
    return await response.json();
}
