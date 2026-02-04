import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export enum TransactionStatus {
    PENDING = 'PENDING',
    COMPLETED = 'COMPLETED',
    FAILED = 'FAILED',
}

interface TransactionLogAttributes {
    id: string;
    idempotencyKey: string;
    sourceWalletId: number;
    destinationWalletId: number;
    amount: string;
    status: TransactionStatus;
    metadata?: object;
    createdAt?: Date;
    updatedAt?: Date;
}

interface TransactionLogCreationAttributes extends Optional<TransactionLogAttributes, 'id' | 'status'> { }

class TransactionLog extends Model<TransactionLogAttributes, TransactionLogCreationAttributes>
    implements TransactionLogAttributes {
    public id!: string;
    public idempotencyKey!: string;
    public sourceWalletId!: number;
    public destinationWalletId!: number;
    public amount!: string;
    public status!: TransactionStatus;
    public metadata?: object;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

TransactionLog.init(
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        idempotencyKey: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        sourceWalletId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        destinationWalletId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        amount: {
            type: DataTypes.DECIMAL(20, 2),
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM(...Object.values(TransactionStatus)),
            allowNull: false,
            defaultValue: TransactionStatus.PENDING,
        },
        metadata: {
            type: DataTypes.JSONB,
            allowNull: true,
        },
    },
    {
        sequelize,
        tableName: 'transaction_logs',
        timestamps: true,
    }
);

export default TransactionLog;
