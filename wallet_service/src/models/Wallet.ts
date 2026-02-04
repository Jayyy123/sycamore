import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface WalletAttributes {
    id: number;
    userId: number;
    balance: string;
    version: number;
    createdAt?: Date;
    updatedAt?: Date;
}

interface WalletCreationAttributes extends Optional<WalletAttributes, 'id' | 'version'> { }

class Wallet extends Model<WalletAttributes, WalletCreationAttributes> implements WalletAttributes {
    public id!: number;
    public userId!: number;
    public balance!: string;
    public version!: number;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Wallet.init(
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
        balance: {
            type: DataTypes.DECIMAL(20, 2),
            allowNull: false,
            defaultValue: '0.00',
        },
        version: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
        },
    },
    {
        sequelize,
        tableName: 'wallets',
        timestamps: true,
    }
);

export default Wallet;
