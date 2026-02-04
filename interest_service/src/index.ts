import sequelize from './config/database';
import { AccrualService } from './services/AccrualService';

async function main(): Promise<void> {
    try {
        await sequelize.authenticate();
        console.log('Database connected');

        const accrualService = new AccrualService();
        const today = new Date();

        console.log(`Processing daily accrual for ${today.toISOString().split('T')[0]}`);
        await accrualService.processDailyAccrual(today);
        console.log('Accrual processing completed');

    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

main();
