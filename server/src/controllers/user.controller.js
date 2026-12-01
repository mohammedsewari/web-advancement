import { registerUser, loginUser } from '../services/user-service.js';

export async function register(req, res) {
    const { email, password, role } = req.body;
    const user = await registerUser(email, password, role);
    res.status(201).json(user);
}

export async function login(req, res) {
    const { email, password } = req.body;
    const token = await loginUser(email, password);
    res.status(200).json({ token });
}