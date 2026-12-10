import { Op } from 'sequelize';
import { Locker, Reservation } from '../models/index.js';

export async function getAllLockers(filters = {}) {
    const where = {};
    if (filters.station) {
        where.station = { [Op.like]: `%${filters.station}%` };
    }
    if (filters.size) {
        where.size = filters.size;
    }

    const lockers = await Locker.findAll({
        where,
        include: [{ model: Reservation, attributes: ['id'] }]
    });

    return lockers.map((locker) => {
        const plain = locker.toJSON();
        const activeReservations = plain.Reservations ? plain.Reservations.length : 0;
        delete plain.Reservations;
        return {
            ...plain,
            activeReservations,
            isAvailable: activeReservations < plain.maxReservationsAtOnce
        };
    });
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
