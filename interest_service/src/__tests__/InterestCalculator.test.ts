import { InterestCalculator } from '../services/InterestCalculator';
import Decimal from 'decimal.js';

describe('InterestCalculator', () => {
    let calculator: InterestCalculator;

    beforeEach(() => {
        calculator = new InterestCalculator();
    });

    describe('leap year detection', () => {
        it('should identify leap years correctly', () => {
            expect(calculator.isLeapYear(2024)).toBe(true);
            expect(calculator.isLeapYear(2028)).toBe(true);
            expect(calculator.isLeapYear(2000)).toBe(true);
        });

        it('should identify non-leap years correctly', () => {
            expect(calculator.isLeapYear(2023)).toBe(false);
            expect(calculator.isLeapYear(2025)).toBe(false);
            expect(calculator.isLeapYear(1900)).toBe(false);
        });

        it('should return correct days in year', () => {
            expect(calculator.getDaysInYear(new Date('2024-01-01'))).toBe(366);
            expect(calculator.getDaysInYear(new Date('2025-01-01'))).toBe(365);
        });
    });

    describe('daily interest calculation', () => {
        it('should calculate daily interest with precision', () => {
            const principal = '10000.00';
            const date = new Date('2025-06-15');
            const interest = calculator.calculateDailyInterest(principal, date);

            const expected = new Decimal(10000)
                .times(27.5)
                .dividedBy(100)
                .dividedBy(365);

            expect(interest).toBe(expected.toFixed(10));
        });

        it('should handle leap year calculations', () => {
            const principal = '10000.00';
            const leapDate = new Date('2024-02-29');
            const normalDate = new Date('2025-02-28');

            const leapInterest = new Decimal(calculator.calculateDailyInterest(principal, leapDate));
            const normalInterest = new Decimal(calculator.calculateDailyInterest(principal, normalDate));

            expect(leapInterest.lessThan(normalInterest)).toBe(true);
        });

        it('should not have floating point errors', () => {
            const principal = '1234.56';
            const date = new Date('2025-01-01');
            const interest = calculator.calculateDailyInterest(principal, date);

            expect(interest).toMatch(/^\d+\.\d{10}$/);

            const asNumber = parseFloat(interest);
            expect(asNumber).toBeGreaterThan(0);
            expect(asNumber).toBeLessThan(parseFloat(principal));
        });

        it('should handle zero principal', () => {
            const interest = calculator.calculateDailyInterest('0.00', new Date('2025-01-01'));
            expect(interest).toBe('0.0000000000');
        });

        it('should handle large amounts', () => {
            const principal = '999999999.99';
            const date = new Date('2025-01-01');
            const interest = calculator.calculateDailyInterest(principal, date);

            const expected = new Decimal(principal)
                .times(27.5)
                .dividedBy(100)
                .dividedBy(365);

            expect(interest).toBe(expected.toFixed(10));
        });
    });

    describe('period interest calculation', () => {
        it('should calculate interest over multiple days', () => {
            const principal = '10000.00';
            const startDate = new Date('2025-01-01');
            const endDate = new Date('2025-01-10');

            const interest = calculator.calculateInterestForPeriod(principal, startDate, endDate);
            const dailyInterest = new Decimal(calculator.calculateDailyInterest(principal, startDate));
            const expected = dailyInterest.times(10);

            expect(interest).toBe(expected.toFixed(10));
        });

        it('should handle period spanning leap year boundary', () => {
            const principal = '10000.00';
            const startDate = new Date('2023-12-31');
            const endDate = new Date('2024-01-02');

            const interest = calculator.calculateInterestForPeriod(principal, startDate, endDate);

            const dec31 = new Decimal(calculator.calculateDailyInterest(principal, new Date('2023-12-31')));
            const jan01 = new Decimal(calculator.calculateDailyInterest(principal, new Date('2024-01-01')));
            const jan02 = new Decimal(calculator.calculateDailyInterest(principal, new Date('2024-01-02')));

            const expected = dec31.plus(jan01).plus(jan02);
            expect(interest).toBe(expected.toFixed(10));
        });

        it('should calculate annual interest accurately', () => {
            const principal = '10000.00';
            const startDate = new Date('2025-01-01');
            const endDate = new Date('2025-12-31');

            const interest = calculator.calculateInterestForPeriod(principal, startDate, endDate);
            const interestDecimal = new Decimal(interest);
            const expectedAnnual = new Decimal(principal).times(27.5).dividedBy(100);

            const difference = interestDecimal.minus(expectedAnnual).abs();
            expect(difference.lessThan(0.01)).toBe(true);
        });
    });

    describe('mathematical precision', () => {
        it('should maintain precision with repeated calculations', () => {
            const principal = '1000.00';
            const date = new Date('2025-01-01');

            const interest1 = calculator.calculateDailyInterest(principal, date);
            const interest2 = calculator.calculateDailyInterest(principal, date);

            expect(interest1).toBe(interest2);
        });

        it('should handle decimal places correctly', () => {
            const principal = '1234.567';
            const date = new Date('2025-01-01');
            const interest = calculator.calculateDailyInterest(principal, date);

            expect(interest).toMatch(/^\d+\.\d{10}$/);
        });
    });
});
