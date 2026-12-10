import * as lockerService from '../services/locker-service.js';
import { broadcast } from '../utils/sse.js';

export async function getAll(req, res) {
    const lockers = await lockerService.getAllLockers(req.query);
    res.status(200).json(lockers);
}

export async function getOne(req, res) {
    const locker = await lockerService.getLockerById(req.params.id);
    res.status(200).json(locker);
}

export async function create(req, res) {
    const locker = await lockerService.createLocker(req.body);
    broadcast('lockers-updated', { action: 'created', lockerId: locker.id });
    res.status(201).json(locker);
}

export async function update(req, res) {
    const locker = await lockerService.updateLocker(req.params.id, req.body);
    broadcast('lockers-updated', { action: 'updated', lockerId: locker.id });
    res.status(200).json(locker);
}

export async function remove(req, res) {
    await lockerService.deleteLocker(req.params.id);
    broadcast('lockers-updated', { action: 'deleted', lockerId: Number(req.params.id) });
    res.status(204).send();
}
