const API_URL = 'http://localhost:3001/api/orders';

export async function getOrders() {
    const response = await fetch(API_URL);
    if (!response.ok) {
        throw new Error('Ошибка при получении заказов');
    }
    return await response.json();
}

export async function getOrdersByUserId(userId) {
    const response = await fetch(`${API_URL}/user/${userId}`);
    if (!response.ok) {
        throw new Error('Ошибка при получении заказов пользователя');
    }
    return await response.json();
}

export async function getOrderById(id) {
    const response = await fetch(`${API_URL}/${id}`);
    if (!response.ok) {
        throw new Error('Ошибка при получении заказа');
    }
    return await response.json();
}

export async function createOrder(orderData) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Ошибка при создании заказа');
    }
    return await response.json();
}

export async function updateOrder(id, orderData) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
    });
    if (!response.ok) {
        throw new Error('Ошибка при обновлении заказа');
    }
    return await response.json();
}

export async function deleteOrder(id) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        throw new Error('Ошибка при удалении заказа');
    }
    return await response.json();
}