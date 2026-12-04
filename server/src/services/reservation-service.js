import { Reservation, Locker, User } from '../models/index.js';

export async function getAllReservations(user) {
    if (user.role === 'admin') {
        return await Reservation.findAll({ include: [Locker, User] });
    }
    return await Reservation.findAll({
        where: { userId: user.id },
        include: [Locker]
    });
}

export async function createReservation(userId, { lockerId, startTime, duration }) {
    const locker = await Locker.findByPk(lockerId);
    if (!locker) {
        const error = new Error('Locker not found');
        error.status = 404;
        throw error;
    }

    const activeCount = await Reservation.count({ where: { lockerId } });
    if (activeCount >= locker.maxReservationsAtOnce) {
        const error = new Error('Locker is already fully reserved');
        error.status = 409;
        throw error;
    }

    return await Reservation.create({
        userId,
        lockerId,
        startTime,
        duration
    });
}

export async function deleteReservation(id, user) {
    const reservation = await Reservation.findByPk(id);
    if (!reservation) {
        const error = new Error('Reservation not found');
        error.status = 404;
        throw error;
    }

    if (user.role !== 'admin' && reservation.userId !== user.id) {
        const error = new Error('Not authorized to cancel this reservation');
        error.status = 403;
        throw error;
    }

    await reservation.destroy();
}
