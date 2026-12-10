<script setup>
defineProps({
    locker: {
        type: Object,
        required: true
    }
});

const emit = defineEmits(['reserve']);
</script>

<template>
    <div>
        <h3>{{ locker.number }} — {{ locker.station }}</h3>
        <p>Size: {{ locker.size }}</p>
        <p>Price: €{{ locker.pricePerHour }} / hour</p>
        <p>
            Status:
            <span>{{ locker.isAvailable ? 'Available' : 'Full' }}</span>
            ({{ locker.activeReservations }}/{{ locker.maxReservationsAtOnce }})
        </p>
        <button
            :disabled="!locker.isAvailable"
            @click="emit('reserve', locker)"
        >
            Reserve
        </button>
    </div>
</template>
