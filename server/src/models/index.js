import { sequelize } from '../config/database.js';
import { User } from './user.js';
import { Locker } from './locker.js';
import { Reservation } from './reservation.js';

User.hasMany(Reservation, { foreignKey: 'userId', onDelete: 'CASCADE' });
Reservation.belongsTo(User, { foreignKey: 'userId' });

Locker.hasMany(Reservation, { foreignKey: 'lockerId', onDelete: 'CASCADE' });
Reservation.belongsTo(Locker, { foreignKey: 'lockerId' });

export { sequelize, User, Locker, Reservation };