import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './swagger-config.js';
import userRouter from './routes/user-router.js';
import lockerRouter from './routes/locker-router.js';
import reservationRouter from './routes/reservation-router.js';
import { addClient } from './utils/sse.js';
import { initDatabase } from './models/index.js';

const app = express();

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:4173'] }));
app.use(express.json({ limit: '20kb' }));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/users', userRouter);
app.use('/api/lockers', lockerRouter);
app.use('/api/reservations', reservationRouter);
app.get('/api/events', addClient);

app.use((req, res) => {
    res.status(404).json({ message: 'Endpoint not found.' });
});

app.use((err, req, res, _next) => {
    let status = err.status || 500;
    let message = err.message;
    if (err.name === 'SequelizeUniqueConstraintError') {
        status = 409;
        message = 'Email or locker number already exists.';
    }
    res.status(status).json({
        message: status >= 500 ? 'An unexpected server error occurred.' : message
    });
});

await initDatabase();

if (process.env.NODE_ENV !== 'test') {
    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log('Locker API listening on port ' + port));
}

export default app;
