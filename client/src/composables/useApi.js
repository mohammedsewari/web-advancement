import { useAuthStore } from '../stores/auth.js';

const BASE_URL = 'http://localhost:3000/api';

export function useApi() {
    const authStore = useAuthStore();

    async function request(endpoint, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (authStore.token) {
            headers.Authorization = `Bearer ${authStore.token}`;
        }

        const res = await fetch(`${BASE_URL}${endpoint}`, {
            ...options,
            headers
        });

        if (res.status === 204) {
            return null;
        }

        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || 'Request failed');
        }

        return data;
    }

    return { request };
}
