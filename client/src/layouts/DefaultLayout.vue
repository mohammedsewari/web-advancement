<script setup>
import { RouterLink, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.js';

const router = useRouter();
const authStore = useAuthStore();

function handleLogout() {
    authStore.logout();
    router.push('/login');
}
</script>

<template>
    <div>
        <header>
            <nav>
                <RouterLink to="/">Lockers</RouterLink>
                <RouterLink v-if="authStore.isAuthenticated" to="/reservations">
                    My Reservations
                </RouterLink>
                <RouterLink v-if="authStore.isAdmin" to="/admin">
                    Admin Panel
                </RouterLink>

                <span v-if="authStore.isAuthenticated">
                    {{ authStore.user?.email }}
                    <button type="button" @click="handleLogout">Logout</button>
                </span>
                <RouterLink v-else to="/login">Login</RouterLink>
            </nav>
        </header>

        <main>
            <slot />
        </main>
    </div>
</template>
