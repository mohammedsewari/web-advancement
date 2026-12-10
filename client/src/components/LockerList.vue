<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import LockerCard from '../components/LockerCard.vue';

const lockers = ref([]);
const stationFilter = ref('');
const sizeFilter = ref('');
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
    const url = queryString
        ? `http://localhost:3000/api/lockers?${queryString}`
        : 'http://localhost:3000/api/lockers';

    const res = await fetch(url);
    if (!res.ok) {
        errorMessage.value = 'Failed to load lockers.';
        return;
    }
    lockers.value = await res.json();
}

function handleReserve(locker) {
    console.log('Selected locker for Step 13/14 booking:', locker.id);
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

        <p v-if="errorMessage">{{ errorMessage }}</p>

        <div v-if="lockers.length === 0">No lockers found.</div>
        <div v-else>
            <LockerCard
                v-for="locker in lockers"
                :key="locker.id"
                :locker="locker"
                @reserve="handleReserve"
            />
        </div>
    </div>
</template>
