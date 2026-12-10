<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.js';
import { useApi } from '../composables/useApi.js';
import LockerCard from '../components/LockerCard.vue';

const router = useRouter();
const authStore = useAuthStore();
const { request } = useApi();

const lockers = ref([]);
const stationFilter = ref('');
const sizeFilter = ref('');
const selectedLocker = ref(null);
const startTime = ref('');
const duration = ref(2);
const feedbackMessage = ref('');
const errorMessage = ref('');
let eventSource = null;

async function fetchLockers() {
    const params = new URLSearchParams();
    if (stationFilter.value.trim()) {
        params.append('station', stationFilter.value.trim());
    }
    if (sizeFilter.value) {
        params.append('size', sizeFilter.value);
    }

    const queryString = params.toString();
    const endpoint = queryString ? `/lockers?${queryString}` : '/lockers';

    try {
        lockers.value = await request(endpoint);
    } catch (err) {
        errorMessage.value = err.message;
    }
}

function openBookingForm(locker) {
    if (!authStore.isAuthenticated) {
        router.push('/login');
        return;
    }
    selectedLocker.value = locker;
    startTime.value = new Date().toISOString().slice(0, 16);
    duration.value = 2;
    feedbackMessage.value = '';
    errorMessage.value = '';
}

async function confirmBooking() {
    if (!selectedLocker.value) return;
    errorMessage.value = '';

    try {
        await request('/reservations', {
            method: 'POST',
            body: JSON.stringify({
                lockerId: selectedLocker.value.id,
                startTime: new Date(startTime.value).toISOString(),
                duration: Number(duration.value)
            })
        });
        feedbackMessage.value = `Reserved locker ${selectedLocker.value.number}.`;
        selectedLocker.value = null;
        await fetchLockers();
    } catch (err) {
        errorMessage.value = err.message;
    }
}

onMounted(() => {
    fetchLockers();

    eventSource = new EventSource('http://localhost:3000/api/events');
    eventSource.addEventListener('lockers-updated', () => {
        fetchLockers();
    });
});

onUnmounted(() => {
    if (eventSource) {
        eventSource.close();
    }
});
</script>

<template>
    <div>
        <h1>Train Lockers</h1>

        <div>
            <input
                v-model="stationFilter"
                type="text"
                placeholder="Filter by station..."
                @input="fetchLockers"
            />
            <select v-model="sizeFilter" @change="fetchLockers">
                <option value="">All sizes</option>
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
            </select>
        </div>

        <p v-if="feedbackMessage">{{ feedbackMessage }}</p>
        <p v-if="errorMessage">{{ errorMessage }}</p>

        <form v-if="selectedLocker" @submit.prevent="confirmBooking">
            <h2>Book Locker {{ selectedLocker.number }} ({{ selectedLocker.station }})</h2>
            <div>
                <label for="startTime">Start Time</label>
                <input id="startTime" v-model="startTime" type="datetime-local" required />
            </div>
            <div>
                <label for="duration">Duration (hours)</label>
                <input id="duration" v-model.number="duration" type="number" min="0.5" step="0.5" required />
            </div>
            <p>Total: €{{ (selectedLocker.pricePerHour * duration).toFixed(2) }}</p>
            <button type="submit">Confirm Reservation</button>
            <button type="button" @click="selectedLocker = null">Cancel</button>
        </form>

        <div v-if="lockers.length === 0">No lockers found.</div>
        <div v-else>
            <LockerCard
                v-for="locker in lockers"
                :key="locker.id"
                :locker="locker"
                @reserve="openBookingForm"
            />
        </div>
    </div>
</template>
