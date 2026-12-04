import * as lockerService from '../services/locker-service.js';

export async function getAll(req, res) {
    const lockers = await lockerService.getAllLockers();
    res.status(200).json(lockers);
}

export async function getOne(req, res) {
    const locker = await lockerService.getLockerById(req.params.id);
    res.status(200).json(locker);
}

export async function create(req, res) {
    const locker = await lockerService.createLocker(req.body);
    res.status(201).json(locker);
}

export async function update(req, res) {
    const locker = await lockerService.updateLocker(req.params.id, req.body);
    res.status(200).json(locker);
}

export async function remove(req, res) {
    await lockerService.deleteLocker(req.params.id);
    res.status(204).send();
}
