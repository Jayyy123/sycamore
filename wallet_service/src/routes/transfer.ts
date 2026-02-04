import express, { Request, Response, NextFunction } from 'express';
import { TransferService } from '../services/TransferService';

const router = express.Router();
const transferService = new TransferService();

interface TransferRequestBody {
    idempotencyKey: string;
    sourceWalletId: number;
    destinationWalletId: number;
    amount: string;
}

router.post('/transfer', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { idempotencyKey, sourceWalletId, destinationWalletId, amount } = req.body as TransferRequestBody;

        if (!idempotencyKey || !sourceWalletId || !destinationWalletId || !amount) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const result = await transferService.transfer({
            idempotencyKey,
            sourceWalletId,
            destinationWalletId,
            amount,
        });

        return res.status(200).json(result);
    } catch (error) {
        next(error);
    }
});

export default router;
