<script setup>
import { ref, onMounted } from 'vue';
import { useApi } from '../composables/useApi.js';

const { request } = useApi();

const lockers = ref([]);
const editingId = ref(null);
const number = ref('');
const station = ref('');
const size = ref('medium');
const pricePerHour = ref(2.5);
const maxReservationsAtOnce = ref(1);
const errorMessage = ref('');

async function loadLockers() {
    errorMessage.value = '';
    try {
        lockers.value = await request('/lockers');
    } catch (err) {
        errorMessage.value = err.message;
    }
}

function resetForm() {
    editingId.value = null;
    number.value = '';
    station.value = '';
    size.value = 'medium';
    pricePerHour.value = 2.5;
    maxReservationsAtOnce.value = 1;
}

function startEdit(locker) {
    editingId.value = locker.id;
    number.value = locker.number;
    station.value = locker.station;
    size.value = locker.size;
    pricePerHour.value = locker.pricePerHour;
    maxReservationsAtOnce.value = locker.maxReservationsAtOnce;
}

async function saveLocker() {
    errorMessage.value = '';
    const payload = {
        number: number.value,
        station: station.value,
        size: size.value,
        pricePerHour: Number(pricePerHour.value),
        maxReservationsAtOnce: Number(maxReservationsAtOnce.value)
    };

    try {
        if (editingId.value) {
            await request(`/lockers/${editingId.value}`, {
                method: 'PUT',
                body: JSON.stringify(payload)
            });
        } else {
            await request('/lockers', {
                method: 'POST',
                body: JSON.stringify(payload)
            });
        }
        resetForm();
        await loadLockers();
    } catch (err) {
        errorMessage.value = err.message;
    }
}

async function deleteLocker(id) {
    errorMessage.value = '';
    try {
        await request(`/lockers/${id}`, { method: 'DELETE' });
        await loadLockers();
    } catch (err) {
        errorMessage.value = err.message;
    }
}

onMounted(loadLockers);
</script>

<template>
    <div>
        <h1>Admin — Manage Lockers</h1>

        <p v-if="errorMessage">{{ errorMessage }}</p>

        <form @submit.prevent="saveLocker">
            <h2>{{ editingId ? 'Edit Locker' : 'Add New Locker' }}</h2>

            <div>
                <label for="number">Locker Number</label>
                <input id="number" v-model="number" type="text" placeholder="RTD-01" required />
            </div>

            <div>
                <label for="station">Station</label>
                <input id="station" v-model="station" type="text" placeholder="Rotterdam Centraal" required />
            </div>

            <div>
                <label for="size">Size</label>
                <select id="size" v-model="size">
                    <option value="small">Small</option>
                    <option value="medium">Medium</option>
                    <option value="large">Large</option>
                </select>
            </div>

            <div>
                <label for="price">Price per Hour (€)</label>
                <input id="price" v-model.number="pricePerHour" type="number" step="0.5" min="0" required />
            </div>

            <div>
                <label for="capacity">Max Reservations At Once</label>
                <input id="capacity" v-model.number="maxReservationsAtOnce" type="number" min="1" required />
            </div>

            <button type="submit">{{ editingId ? 'Update Locker' : 'Create Locker' }}</button>
            <button v-if="editingId" type="button" @click="resetForm">Cancel</button>
        </form>

        <div>
            <h2>Existing Lockers</h2>
            <div v-for="locker in lockers" :key="locker.id">
                <span>
                    {{ locker.number }} — {{ locker.station }} ({{ locker.size }}, €{{ locker.pricePerHour }}/hr)
                </span>
                <button type="button" @click="startEdit(locker)">Edit</button>
                <button type="button" @click="deleteLocker(locker.id)">Delete</button>
            </div>
        </div>
    </div>
</template>
