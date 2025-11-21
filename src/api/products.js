const API_URL = 'http://localhost:3001/api/products';

export async function getProducts() {
    const response = await fetch(API_URL);
    if (!response.ok) {
        throw new Error('Ошибка при получении товаров');
    }
    return await response.json();
}

export async function getProductById(id) {
    const response = await fetch(`${API_URL}/${id}`);
    if (!response.ok) {
        throw new Error('Ошибка при получении товара');
    }
    return await response.json();
}

export async function createProduct(productData) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
    });
    if (!response.ok) {
        throw new Error('Ошибка при создании товара');
    }
    return await response.json();
}

export async function updateProduct(id, productData) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
    });
    if (!response.ok) {
        throw new Error('Ошибка при обновлении товара');
    }
    return await response.json();
}

export async function deleteProduct(id) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        throw new Error('Ошибка при удалении товара');
    }
    return await response.json();
}