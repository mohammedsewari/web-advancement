import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

function parseJwtPayload(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(atob(base64));
    } catch {
        return null;
    }
}

export const useAuthStore = defineStore('auth', () => {
    const token = ref(localStorage.getItem('token') || null);
    const user = ref(token.value ? parseJwtPayload(token.value) : null);

    const isAuthenticated = computed(() => Boolean(token.value && user.value));
    const isAdmin = computed(() => user.value?.role === 'admin');

    function setToken(newToken) {
        token.value = newToken;
        if (newToken) {
            localStorage.setItem('token', newToken);
            user.value = parseJwtPayload(newToken);
        } else {
            localStorage.removeItem('token');
            user.value = null;
        }
    }

    async function login(email, password) {
        const res = await fetch('http://localhost:3000/api/users/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || 'Login failed');
        }

        setToken(data.token);
    }

    async function register(email, password) {
        const res = await fetch('http://localhost:3000/api/users/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || 'Registration failed');
        }

        await login(email, password);
    }

    function logout() {
        setToken(null);
    }

    return {
        token,
        user,
        isAuthenticated,
        isAdmin,
        login,
        register,
        logout
    };
});
