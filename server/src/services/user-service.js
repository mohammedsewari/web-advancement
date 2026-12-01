import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

export async function registerUser(email, password, role) {
    const user = await User.create({ email, password, role });
    return { id: user.id, email: user.email, role: user.role };
}

export async function loginUser(email, password) {
    const user = await User.findOne({ where: { email } });
    if (!user) throw new Error('User not found');

    const valid = await user.comparePassword(password);
    if (!valid) throw new Error('Wrong password');

    const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
    );

    return token;
}