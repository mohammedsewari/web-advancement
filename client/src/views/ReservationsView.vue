<script setup>
import { ref, onMounted } from 'vue';
import { useAuthStore } from '../stores/auth.js';
import { useApi } from '../composables/useApi.js';

const authStore = useAuthStore();
const { request } = useApi();

const reservations = ref([]);
const errorMessage = ref('');

async function loadReservations() {
    errorMessage.value = '';
    try {
        reservations.value = await request('/reservations');
    } catch (err) {
        errorMessage.value = err.message;
    }
}

async function cancelReservation(id) {
    errorMessage.value = '';
    try {
        await request(`/reservations/${id}`, { method: 'DELETE' });
        reservations.value = reservations.value.filter((r) => r.id !== id);
    } catch (err) {
        errorMessage.value = err.message;
    }
}

onMounted(loadReservations);
</script>

<template>
    <div>
        <h1>{{ authStore.isAdmin ? 'All Reservations (Admin)' : 'My Reservations' }}</h1>

        <p v-if="errorMessage">{{ errorMessage }}</p>

        <div v-if="reservations.length === 0">No active reservations.</div>
        <div v-else>
            <div v-for="reservation in reservations" :key="reservation.id">
                <h3>
                    Locker {{ reservation.Locker?.number }} — {{ reservation.Locker?.station }}
                </h3>
                <p v-if="authStore.isAdmin && reservation.User">
                    User: {{ reservation.User.email }}
                </p>
                <p>Start: {{ new Date(reservation.startTime).toLocaleString() }}</p>
                <p>Duration: {{ reservation.duration }} hours</p>
                <button type="button" @click="cancelReservation(reservation.id)">
                    Cancel Reservation
                </button>
            </div>
        </div>
    </div>
</template>
