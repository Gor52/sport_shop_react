const API_URL = 'http://localhost:3001/api/reviews';

export async function getReviews() {
    const response = await fetch(API_URL);
    if (!response.ok) {
        throw new Error('Ошибка при получении отзывов');
    }
    return await response.json();
}

export async function getReviewById(id) {
    const response = await fetch(`${API_URL}/${id}`);
    if (!response.ok) {
        throw new Error('Ошибка при получении отзыва');
    }
    return await response.json();
}

export async function getReviewsByProductId(productId) {
    const response = await fetch(`${API_URL}/product/${productId}`);
    if (!response.ok) {
        throw new Error('Ошибка при получении отзывов товара');
    }
    return await response.json();
}

export async function getReviewsByUserId(userId) {
    const response = await fetch(`${API_URL}/user/${userId}`);
    if (!response.ok) {
        throw new Error('Ошибка при получении отзывов пользователя');
    }
    return await response.json();
}

export async function createReview(reviewData) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(reviewData),
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Ошибка при создании отзыва');
    }
    return await response.json();
}

export async function updateReview(id, reviewData) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(reviewData),
    });
    if (!response.ok) {
        throw new Error('Ошибка при обновлении отзыва');
    }
    return await response.json();
}

export async function deleteReview(id) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        throw new Error('Ошибка при удалении отзыва');
    }
    return await response.json();
}