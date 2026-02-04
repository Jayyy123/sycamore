import express, { Request, Response, NextFunction } from 'express';
import transferRouter from './routes/transfer';
import sequelize from './config/database';

const app = express();

app.use(express.json());

app.use('/api', transferRouter);

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    console.error(err.stack);
    res.status(500).json({ error: err.message });
});

export async function startServer(): Promise<void> {
    try {
        await sequelize.authenticate();
        console.log('Database connected');

        const PORT = process.env.PORT || 3001;
        app.listen(PORT, () => {
            console.log(`Wallet service running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

export default app;
