const API_URL = 'http://localhost:3001/api/manufacturers';

export async function getManufacturers() {
    const response = await fetch(API_URL);
    if (!response.ok) {
        throw new Error('Ошибка при получении производителей');
    }
    return await response.json();
}

export async function getManufacturerById(id) {
    const response = await fetch(`${API_URL}/${id}`);
    if (!response.ok) {
        throw new Error('Ошибка при получении производителя');
    }
    return await response.json();
}

export async function createManufacturer(manufacturerData) {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(manufacturerData),
    });
    if (!response.ok) {
        throw new Error('Ошибка при создании производителя');
    }
    return await response.json();
}

export async function updateManufacturer(id, manufacturerData) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(manufacturerData),
    });
    if (!response.ok) {
        throw new Error('Ошибка при обновлении производителя');
    }
    return await response.json();
}

export async function deleteManufacturer(id) {
    const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        throw new Error('Ошибка при удалении производителя');
    }
    return await response.json();
}