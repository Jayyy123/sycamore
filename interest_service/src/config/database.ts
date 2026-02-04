import { Sequelize, Op } from 'sequelize';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env') });

const isTest = process.env.NODE_ENV === 'test';

const sequelize = isTest
    ? new Sequelize('sqlite::memory:', { logging: false })
    : new Sequelize(process.env.DATABASE_URL || 'postgresql://localhost:5432/interest_db', {
        dialect: 'postgres',
        logging: false,
    });

export { Op };
export default sequelize;
