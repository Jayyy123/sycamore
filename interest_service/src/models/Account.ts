import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface AccountAttributes {
    id: number;
    userId: number;
    principal: string;
    interestRate: string;
    createdAt?: Date;
    updatedAt?: Date;
}

interface AccountCreationAttributes extends Optional<AccountAttributes, 'id' | 'interestRate'> { }

class Account extends Model<AccountAttributes, AccountCreationAttributes> implements AccountAttributes {
    public id!: number;
    public userId!: number;
    public principal!: string;
    public interestRate!: string;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Account.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            unique: true,
        },
        principal: {
            type: DataTypes.DECIMAL(20, 2),
            allowNull: false,
            defaultValue: '0.00',
        },
        interestRate: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
            defaultValue: '27.50',
        },
    },
    {
        sequelize,
        tableName: 'accounts',
        timestamps: true,
    }
);

export default Account;
