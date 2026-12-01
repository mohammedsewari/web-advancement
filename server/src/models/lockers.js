import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

export const Locker = sequelize.define('Locker', {
    number: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            len: [1, 20]
        }
    },
    station: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            len: [1, 100]
        }
    },
    size: {
        type: DataTypes.ENUM('small', 'medium', 'large'),
        allowNull: false
    },
    pricePerHour: {
        type: DataTypes.FLOAT,
        allowNull: false,
        validate: {
            min: 0
        }
    },
    maxReservationsAtOnce: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        validate: {
            min: 1
        }
    }
}, {
    tableName: 'lockers'
});