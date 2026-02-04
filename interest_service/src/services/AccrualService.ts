import Account from '../models/Account';
import InterestAccrual from '../models/InterestAccrual';
import { InterestCalculator } from './InterestCalculator';
import sequelize, { Op } from '../config/database';

export class AccrualService {
    private calculator: InterestCalculator;

    constructor() {
        this.calculator = new InterestCalculator();
    }

    async processDailyAccrual(date: Date): Promise<void> {
        const accounts = await Account.findAll();
        const transaction = await sequelize.transaction();

        try {
            for (const account of accounts) {
                const existing = await InterestAccrual.findOne({
                    where: {
                        accountId: account.id,
                        accrualDate: date,
                    },
                    transaction,
                });

                if (existing) {
                    continue;
                }

                const interestAmount = this.calculator.calculateDailyInterest(account.principal, date);
                const daysInYear = this.calculator.getDaysInYear(date);

                await InterestAccrual.create(
                    {
                        accountId: account.id,
                        accrualDate: date,
                        principal: account.principal,
                        rate: account.interestRate,
                        interestAmount,
                        daysInYear,
                    },
                    { transaction }
                );
            }

            await transaction.commit();
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    async getAccountInterest(accountId: number, startDate: Date, endDate: Date): Promise<string> {
        const accruals = await InterestAccrual.findAll({
            where: {
                accountId,
                accrualDate: {
                    [Op.between]: [startDate, endDate],
                },
            },
        });

        const total = accruals.reduce((sum, accrual) => {
            return sum + parseFloat(accrual.interestAmount);
        }, 0);

        return total.toFixed(10);
    }
}
