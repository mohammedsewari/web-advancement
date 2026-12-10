<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.js';

const router = useRouter();
const authStore = useAuthStore();

const isRegisterMode = ref(false);
const email = ref('');
const password = ref('');
const errorMessage = ref('');

async function handleSubmit() {
    errorMessage.value = '';
    try {
        if (isRegisterMode.value) {
            await authStore.register(email.value, password.value);
        } else {
            await authStore.login(email.value, password.value);
        }
        router.push('/');
    } catch (err) {
        errorMessage.value = err.message;
    }
}
</script>

<template>
    <div>
        <h1>{{ isRegisterMode ? 'Create Account' : 'Sign In' }}</h1>

        <form @submit.prevent="handleSubmit">
            <div>
                <label for="email">Email</label>
                <input
                    id="email"
                    v-model="email"
                    type="email"
                    required
                />
            </div>

            <div>
                <label for="password">Password</label>
                <input
                    id="password"
                    v-model="password"
                    type="password"
                    minlength="6"
                    required
                />
            </div>

            <p v-if="errorMessage">{{ errorMessage }}</p>

            <button type="submit">
                {{ isRegisterMode ? 'Register' : 'Login' }}
            </button>
        </form>

        <button type="button" @click="isRegisterMode = !isRegisterMode">
            {{ isRegisterMode ? 'Already have an account? Sign in' : 'Need an account? Register' }}
        </button>
    </div>
</template>
