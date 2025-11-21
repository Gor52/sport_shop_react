const API_URL = 'http://localhost:3001/api/auth';

export async function login(credentials) {
    const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            login: credentials.login || credentials.email,
            password: credentials.password
        }),
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Ошибка при авторизации');
    }
    
    return await response.json();
}

export async function register(userData) {
    const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            last_name: userData.last_name,
            first_name: userData.first_name,
            middle_name: userData.middle_name || null,
            login: userData.login,
            password: userData.password,
            email: userData.email,
            phone_number: userData.phone_number || null
        }),
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Ошибка при регистрации');
    }
    
    return await response.json();
}

