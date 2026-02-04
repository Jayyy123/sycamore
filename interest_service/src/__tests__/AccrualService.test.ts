import { AccrualService } from '../services/AccrualService';
import Account from '../models/Account';
import InterestAccrual from '../models/InterestAccrual';
import sequelize from '../config/database';

describe('AccrualService', () => {
    let accrualService: AccrualService;

    beforeAll(async () => {
        await sequelize.sync({ force: true });
    });

    beforeEach(async () => {
        accrualService = new AccrualService();
        await Account.destroy({ where: {} });
        await InterestAccrual.destroy({ where: {} });
    });

    afterAll(async () => {
        await sequelize.close();
    });

    describe('daily accrual processing', () => {
        it('should process accrual for all accounts', async () => {
            await Account.create({ userId: 1, principal: '10000.00' });
            await Account.create({ userId: 2, principal: '5000.00' });

            const date = new Date('2025-01-15');
            await accrualService.processDailyAccrual(date);

            const accruals = await InterestAccrual.findAll();
            expect(accruals).toHaveLength(2);

            const accrual1 = accruals.find((a) => parseFloat(String(a.principal)) === 10000);
            expect(accrual1?.daysInYear).toBe(365);
            expect(parseFloat(String(accrual1!.interestAmount))).toBeGreaterThan(0);
        });

        it('should be idempotent for same date', async () => {
            await Account.create({ userId: 1, principal: '10000.00' });

            const date = new Date('2025-01-15');
            await accrualService.processDailyAccrual(date);
            await accrualService.processDailyAccrual(date);

            const accruals = await InterestAccrual.findAll();
            expect(accruals).toHaveLength(1);
        });

        it('should handle leap year correctly', async () => {
            await Account.create({ userId: 1, principal: '10000.00' });

            const leapDate = new Date('2024-02-29');
            await accrualService.processDailyAccrual(leapDate);

            const accrual = await InterestAccrual.findOne();
            expect(accrual?.daysInYear).toBe(366);
        });
    });

    describe('interest aggregation', () => {
        it('should calculate total interest for period', async () => {
            const account = await Account.create({ userId: 1, principal: '10000.00' });

            const dates = [
                new Date('2025-01-01'),
                new Date('2025-01-02'),
                new Date('2025-01-03'),
            ];

            for (const date of dates) {
                await accrualService.processDailyAccrual(date);
            }

            const total = await accrualService.getAccountInterest(
                account.id,
                new Date('2025-01-01'),
                new Date('2025-01-03')
            );

            expect(parseFloat(total)).toBeGreaterThan(0);

            const accruals = await InterestAccrual.findAll();
            const expectedTotal = accruals.reduce((sum, a) => sum + parseFloat(a.interestAmount), 0);
            expect(parseFloat(total)).toBeCloseTo(expectedTotal, 10);
        });

        it('should handle zero principal', async () => {
            await Account.create({ userId: 1, principal: '0.00' });

            await accrualService.processDailyAccrual(new Date('2025-01-01'));

            const accrual = await InterestAccrual.findOne();
            expect(parseFloat(String(accrual?.interestAmount))).toBe(0);
        });

        it('should handle large principal amounts', async () => {
            await Account.create({ userId: 1, principal: '999999.99' });

            await accrualService.processDailyAccrual(new Date('2025-01-01'));

            const accrual = await InterestAccrual.findOne();
            const interestAmount = parseFloat(String(accrual!.interestAmount));
            expect(interestAmount).toBeGreaterThan(0);
            expect(String(accrual?.interestAmount)).toMatch(/^\d+\.?\d*/);
        });
    });
});
