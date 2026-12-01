import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

export const Reservation = sequelize.define('Reservation', {
    startTime: {
        type: DataTypes.DATE,
        allowNull: false
    },
    duration: {
        type: DataTypes.FLOAT,
        allowNull: false,
        validate: {
            min: 0.5
        }
    },
    status: {
        type: DataTypes.ENUM('active', 'cancelled', 'completed'),
        allowNull: false,
        defaultValue: 'active'
    }
}, {
    tableName: 'reservations'
});