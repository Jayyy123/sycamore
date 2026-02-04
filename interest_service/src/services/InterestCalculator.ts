import Decimal from 'decimal.js';

export class InterestCalculator {
    private readonly ANNUAL_RATE = new Decimal('27.5');

    isLeapYear(year: number): boolean {
        return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    }

    getDaysInYear(date: Date): number {
        return this.isLeapYear(date.getFullYear()) ? 366 : 365;
    }

    calculateDailyInterest(principal: string, date: Date): string {
        const principalDecimal = new Decimal(principal);
        const daysInYear = this.getDaysInYear(date);
        const dailyRate = this.ANNUAL_RATE.dividedBy(100).dividedBy(daysInYear);
        const interest = principalDecimal.times(dailyRate);

        return interest.toFixed(10);
    }

    calculateInterestForPeriod(principal: string, startDate: Date, endDate: Date): string {
        let totalInterest = new Decimal(0);
        const current = new Date(startDate);

        while (current <= endDate) {
            const dailyInterest = new Decimal(this.calculateDailyInterest(principal, current));
            totalInterest = totalInterest.plus(dailyInterest);
            current.setDate(current.getDate() + 1);
        }

        return totalInterest.toFixed(10);
    }
}
