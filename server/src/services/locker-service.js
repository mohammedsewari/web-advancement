import { Locker } from '../models/index.js';

export async function getAllLockers() {
    return await Locker.findAll();
}

export async function getLockerById(id) {
    const locker = await Locker.findByPk(id);
    if (!locker) {
        const error = new Error('Locker not found');
        error.status = 404;
        throw error;
    }
    return locker;
}

export async function createLocker(data) {
    return await Locker.create(data);
}

export async function updateLocker(id, data) {
    const locker = await getLockerById(id);
    return await locker.update(data);
}

export async function deleteLocker(id) {
    const locker = await getLockerById(id);
    await locker.destroy();
}
