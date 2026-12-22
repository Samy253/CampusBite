const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function request(endpoint, options = {}) {
    const token = localStorage.getItem('cb_token');

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || `Request failed (${response.status})`);
    }

    return data;
}

// AUTH

export async function registerUser(userData) {
    return request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
    });
}

export async function loginUser(credentials) {
    return request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
    });
}

// RESTAURANTS

export async function getRestaurants() {
    return request('/api/restaurants');
}

export async function createRestaurant(restaurantData) {
    return request('/api/restaurants', {
        method: 'POST',
        body: JSON.stringify(restaurantData),
    });
}

export async function approveRestaurant(id, status) {
    return request(`/api/restaurants/${id}/approval`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
    });
}

// ORDERS

export async function getOrders() {
    return request('/api/orders');
}

export async function createOrder(orderData) {
    return request('/api/orders', {
        method: 'POST',
        body: JSON.stringify(orderData),
    });
}

export async function updateOrder(id, status) {
    return request(`/api/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
    });
}

// GROUP DELIVERY

export async function getBatches(hostel = '') {
    const query = hostel
        ? `?hostel=${encodeURIComponent(hostel)}`
        : '';

    return request(`/api/batches${query}`);
}