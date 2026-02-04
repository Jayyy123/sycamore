import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export enum LedgerEntryType {
    DEBIT = 'DEBIT',
    CREDIT = 'CREDIT',
}

interface LedgerAttributes {
    id: number;
    transactionId: string;
    walletId: number;
    entryType: LedgerEntryType;
    amount: string;
    balanceAfter: string;
    createdAt?: Date;
}

interface LedgerCreationAttributes extends Optional<LedgerAttributes, 'id'> { }

class Ledger extends Model<LedgerAttributes, LedgerCreationAttributes> implements LedgerAttributes {
    public id!: number;
    public transactionId!: string;
    public walletId!: number;
    public entryType!: LedgerEntryType;
    public amount!: string;
    public balanceAfter!: string;
    public readonly createdAt!: Date;
}

Ledger.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        transactionId: {
            type: DataTypes.UUID,
            allowNull: false,
        },
        walletId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        entryType: {
            type: DataTypes.ENUM(...Object.values(LedgerEntryType)),
            allowNull: false,
        },
        amount: {
            type: DataTypes.DECIMAL(20, 2),
            allowNull: false,
        },
        balanceAfter: {
            type: DataTypes.DECIMAL(20, 2),
            allowNull: false,
        },
    },
    {
        sequelize,
        tableName: 'ledger',
        timestamps: true,
        updatedAt: false,
    }
);

export default Ledger;
