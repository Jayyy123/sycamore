import sequelize from '../config/database';
import Wallet from '../models/Wallet';
import TransactionLog, { TransactionStatus } from '../models/TransactionLog';
import Ledger, { LedgerEntryType } from '../models/Ledger';
import { v4 as uuidv4 } from 'uuid';

interface TransferRequest {
    idempotencyKey: string;
    sourceWalletId: number;
    destinationWalletId: number;
    amount: string;
}

interface TransferResult {
    transactionId: string;
    status: TransactionStatus;
    amount: string;
}

export class TransferService {
    async transfer(request: TransferRequest): Promise<TransferResult> {
        const existing = await TransactionLog.findOne({
            where: { idempotencyKey: request.idempotencyKey },
        });

        if (existing) {
            return {
                transactionId: existing.id,
                status: existing.status,
                amount: existing.amount,
            };
        }

        const transaction = await sequelize.transaction();

        try {
            const transactionId = uuidv4();
            const amount = parseFloat(request.amount);

            if (amount <= 0) {
                throw new Error('Amount must be positive');
            }

            if (request.sourceWalletId === request.destinationWalletId) {
                throw new Error('Cannot transfer to same wallet');
            }

            const txLog = await TransactionLog.create(
                {
                    id: transactionId,
                    idempotencyKey: request.idempotencyKey,
                    sourceWalletId: request.sourceWalletId,
                    destinationWalletId: request.destinationWalletId,
                    amount: request.amount,
                    status: TransactionStatus.PENDING,
                },
                { transaction }
            );

            const sourceWallet = await Wallet.findByPk(request.sourceWalletId, {
                transaction,
                lock: transaction.LOCK.UPDATE,
            });

            const destWallet = await Wallet.findByPk(request.destinationWalletId, {
                transaction,
                lock: transaction.LOCK.UPDATE,
            });

            if (!sourceWallet || !destWallet) {
                throw new Error('Wallet not found');
            }

            const sourceBalance = parseFloat(sourceWallet.balance);
            if (sourceBalance < amount) {
                throw new Error('Insufficient funds');
            }

            const newSourceBalance = (sourceBalance - amount).toFixed(2);
            const newDestBalance = (parseFloat(destWallet.balance) + amount).toFixed(2);

            const [updatedRows] = await Wallet.update(
                { balance: newSourceBalance, version: sourceWallet.version + 1 },
                {
                    where: {
                        id: request.sourceWalletId,
                        version: sourceWallet.version,
                    },
                    transaction,
                }
            );

            if (updatedRows === 0) {
                throw new Error('Concurrent modification detected');
            }

            await Wallet.update(
                { balance: newDestBalance, version: destWallet.version + 1 },
                {
                    where: {
                        id: request.destinationWalletId,
                        version: destWallet.version,
                    },
                    transaction,
                }
            );

            await Ledger.create(
                {
                    transactionId,
                    walletId: request.sourceWalletId,
                    entryType: LedgerEntryType.DEBIT,
                    amount: request.amount,
                    balanceAfter: newSourceBalance,
                },
                { transaction }
            );

            await Ledger.create(
                {
                    transactionId,
                    walletId: request.destinationWalletId,
                    entryType: LedgerEntryType.CREDIT,
                    amount: request.amount,
                    balanceAfter: newDestBalance,
                },
                { transaction }
            );

            await txLog.update({ status: TransactionStatus.COMPLETED }, { transaction });

            await transaction.commit();

            return {
                transactionId,
                status: TransactionStatus.COMPLETED,
                amount: request.amount,
            };
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }
}
