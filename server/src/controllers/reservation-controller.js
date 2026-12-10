import * as reservationService from '../services/reservation-service.js';
import { broadcast } from '../utils/sse.js';

export async function getAll(req, res) {
    const reservations = await reservationService.getAllReservations(req.user);
    res.status(200).json(reservations);
}

export async function create(req, res) {
    const reservation = await reservationService.createReservation(req.user.id, req.body);
    broadcast('lockers-updated', { action: 'reserved', lockerId: reservation.lockerId });
    res.status(201).json(reservation);
}

export async function remove(req, res) {
    await reservationService.deleteReservation(req.params.id, req.user);
    broadcast('lockers-updated', { action: 'cancelled', reservationId: Number(req.params.id) });
    res.status(204).send();
}
