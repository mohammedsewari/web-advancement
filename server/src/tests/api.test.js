import request from 'supertest';
import { describe, it, expect, beforeEach } from 'vitest';
import app from '../index.js';
import { sequelize, User, Locker } from '../models/index.js';

describe('Train Locker Reservation API', () => {
    beforeEach(async () => {
        await sequelize.sync({ force: true });
    });

    describe('Users & Auth (/api/users)', () => {
        it('should register a new user and return 201 without password', async () => {
            const res = await request(app)
                .post('/api/users/register')
                .send({
                    email: 'traveler@ns.nl',
                    password: 'password123'
                });

            expect(res.status).toBe(201);
            expect(res.body.email).toBe('traveler@ns.nl');
            expect(res.body.role).toBe('user');
            expect(res.body.password).toBeUndefined();
        });

        it('should login and return a JWT token', async () => {
            await request(app)
                .post('/api/users/register')
                .send({
                    email: 'traveler@ns.nl',
                    password: 'password123'
                });

            const res = await request(app)
                .post('/api/users/login')
                .send({
                    email: 'traveler@ns.nl',
                    password: 'password123'
                });

            expect(res.status).toBe(200);
            expect(res.body.token).toBeDefined();
        });
    });

    describe('Lockers (/api/lockers)', () => {
        it('should return 403 when a regular user tries to create a locker', async () => {
            await request(app)
                .post('/api/users/register')
                .send({
                    email: 'user@ns.nl',
                    password: 'password123'
                });

            const loginRes = await request(app)
                .post('/api/users/login')
                .send({
                    email: 'user@ns.nl',
                    password: 'password123'
                });

            const res = await request(app)
                .post('/api/lockers')
                .set('Authorization', `Bearer ${loginRes.body.token}`)
                .send({
                    number: 'RTD-01',
                    station: 'Rotterdam Centraal',
                    size: 'medium',
                    pricePerHour: 2.5
                });

            expect(res.status).toBe(403);
        });

        it('should allow an admin to create a locker and list it publicly', async () => {
            await User.create({
                email: 'admin@ns.nl',
                password: 'password123',
                role: 'admin'
            });

            const loginRes = await request(app)
                .post('/api/users/login')
                .send({
                    email: 'admin@ns.nl',
                    password: 'password123'
                });

            const createRes = await request(app)
                .post('/api/lockers')
                .set('Authorization', `Bearer ${loginRes.body.token}`)
                .send({
                    number: 'RTD-01',
                    station: 'Rotterdam Centraal',
                    size: 'large',
                    pricePerHour: 4.0
                });

            expect(createRes.status).toBe(201);
            expect(createRes.body.number).toBe('RTD-01');

            const getRes = await request(app).get('/api/lockers');
            expect(getRes.status).toBe(200);
            expect(Array.isArray(getRes.body)).toBe(true);
            expect(getRes.body.length).toBe(1);
        });
    });

    describe('Reservations (/api/reservations)', () => {
        it('should create a reservation and return 409 when locker is at max capacity', async () => {
            const locker = await Locker.create({
                number: 'UTR-05',
                station: 'Utrecht Centraal',
                size: 'small',
                pricePerHour: 1.5,
                maxReservationsAtOnce: 1
            });

            await request(app)
                .post('/api/users/register')
                .send({
                    email: 'first@ns.nl',
                    password: 'password123'
                });

            const firstLogin = await request(app)
                .post('/api/users/login')
                .send({
                    email: 'first@ns.nl',
                    password: 'password123'
                });

            const firstRes = await request(app)
                .post('/api/reservations')
                .set('Authorization', `Bearer ${firstLogin.body.token}`)
                .send({
                    lockerId: locker.id,
                    startTime: new Date().toISOString(),
                    duration: 2
                });

            expect(firstRes.status).toBe(201);

            await request(app)
                .post('/api/users/register')
                .send({
                    email: 'second@ns.nl',
                    password: 'password123'
                });

            const secondLogin = await request(app)
                .post('/api/users/login')
                .send({
                    email: 'second@ns.nl',
                    password: 'password123'
                });

            const conflictRes = await request(app)
                .post('/api/reservations')
                .set('Authorization', `Bearer ${secondLogin.body.token}`)
                .send({
                    lockerId: locker.id,
                    startTime: new Date().toISOString(),
                    duration: 3
                });

            expect(conflictRes.status).toBe(409);
        });

        it('should return 403 when a user tries to delete another user’s reservation', async () => {
            const locker = await Locker.create({
                number: 'AMS-02',
                station: 'Amsterdam Centraal',
                size: 'medium',
                pricePerHour: 3.0,
                maxReservationsAtOnce: 1
            });

            await request(app)
                .post('/api/users/register')
                .send({
                    email: 'owner@ns.nl',
                    password: 'password123'
                });

            const ownerLogin = await request(app)
                .post('/api/users/login')
                .send({
                    email: 'owner@ns.nl',
                    password: 'password123'
                });

            const booking = await request(app)
                .post('/api/reservations')
                .set('Authorization', `Bearer ${ownerLogin.body.token}`)
                .send({
                    lockerId: locker.id,
                    startTime: new Date().toISOString(),
                    duration: 1
                });

            await request(app)
                .post('/api/users/register')
                .send({
                    email: 'intruder@ns.nl',
                    password: 'password123'
                });

            const intruderLogin = await request(app)
                .post('/api/users/login')
                .send({
                    email: 'intruder@ns.nl',
                    password: 'password123'
                });

            const deleteRes = await request(app)
                .delete(`/api/reservations/${booking.body.id}`)
                .set('Authorization', `Bearer ${intruderLogin.body.token}`);

            expect(deleteRes.status).toBe(403);
        });
    });
});
