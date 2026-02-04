import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface InterestAccrualAttributes {
    id: number;
    accountId: number;
    accrualDate: Date;
    principal: string;
    rate: string;
    interestAmount: string;
    daysInYear: number;
    createdAt?: Date;
}

interface InterestAccrualCreationAttributes extends Optional<InterestAccrualAttributes, 'id'> { }

class InterestAccrual extends Model<InterestAccrualAttributes, InterestAccrualCreationAttributes>
    implements InterestAccrualAttributes {
    public id!: number;
    public accountId!: number;
    public accrualDate!: Date;
    public principal!: string;
    public rate!: string;
    public interestAmount!: string;
    public daysInYear!: number;
    public readonly createdAt!: Date;
}

InterestAccrual.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        accountId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        accrualDate: {
            type: DataTypes.DATEONLY,
            allowNull: false,
        },
        principal: {
            type: DataTypes.DECIMAL(20, 2),
            allowNull: false,
        },
        rate: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
        },
        interestAmount: {
            type: DataTypes.DECIMAL(20, 10),
            allowNull: false,
        },
        daysInYear: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    },
    {
        sequelize,
        tableName: 'interest_accruals',
        timestamps: true,
        updatedAt: false,
        indexes: [
            {
                unique: true,
                fields: ['accountId', 'accrualDate'],
            },
        ],
    }
);

export default InterestAccrual;
