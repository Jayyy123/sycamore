import { TransferService } from '../services/TransferService';
import Wallet from '../models/Wallet';
import TransactionLog, { TransactionStatus } from '../models/TransactionLog';
import Ledger from '../models/Ledger';
import sequelize from '../config/database';

describe('TransferService', () => {
    let transferService: TransferService;

    beforeAll(async () => {
        await sequelize.sync({ force: true });
    });

    beforeEach(async () => {
        transferService = new TransferService();
        await Wallet.destroy({ where: {} });
        await TransactionLog.destroy({ where: {} });
        await Ledger.destroy({ where: {} });
    });

    afterAll(async () => {
        await sequelize.close();
    });

    describe('successful transfer', () => {
        it('should transfer funds between wallets', async () => {
            const source = await Wallet.create({ userId: 1, balance: '1000.00' });
            const dest = await Wallet.create({ userId: 2, balance: '500.00' });

            const result = await transferService.transfer({
                idempotencyKey: 'test-key-1',
                sourceWalletId: source.id,
                destinationWalletId: dest.id,
                amount: '100.00',
            });

            expect(result.status).toBe(TransactionStatus.COMPLETED);
            expect(result.amount).toBe('100.00');

            const updatedSource = await Wallet.findByPk(source.id);
            const updatedDest = await Wallet.findByPk(dest.id);

            expect(String(updatedSource?.balance)).toBe('900');
            expect(String(updatedDest?.balance)).toBe('600');
        });

        it('should create ledger entries', async () => {
            const source = await Wallet.create({ userId: 1, balance: '1000.00' });
            const dest = await Wallet.create({ userId: 2, balance: '500.00' });

            await transferService.transfer({
                idempotencyKey: 'test-key-2',
                sourceWalletId: source.id,
                destinationWalletId: dest.id,
                amount: '100.00',
            });

            const ledgerEntries = await Ledger.findAll();
            expect(ledgerEntries).toHaveLength(2);

            const debit = ledgerEntries.find((e) => e.walletId === source.id);
            const credit = ledgerEntries.find((e) => e.walletId === dest.id);

            expect(debit?.entryType).toBe('DEBIT');
            expect(String(debit?.balanceAfter)).toBe('900');
            expect(credit?.entryType).toBe('CREDIT');
            expect(String(credit?.balanceAfter)).toBe('600');
        });
    });

    describe('idempotency', () => {
        it('should return existing transaction for duplicate key', async () => {
            const source = await Wallet.create({ userId: 1, balance: '1000.00' });
            const dest = await Wallet.create({ userId: 2, balance: '500.00' });

            const request = {
                idempotencyKey: 'duplicate-key',
                sourceWalletId: source.id,
                destinationWalletId: dest.id,
                amount: '100.00',
            };

            const result1 = await transferService.transfer(request);
            const result2 = await transferService.transfer(request);

            expect(result1.transactionId).toBe(result2.transactionId);
            expect(result1.status).toBe(TransactionStatus.COMPLETED);

            const updatedSource = await Wallet.findByPk(source.id);
            expect(String(updatedSource?.balance)).toBe('900');
        });
    });

    describe('race conditions', () => {
        it('should handle multiple transfers correctly', async () => {
            const source = await Wallet.create({ userId: 1, balance: '1000.00' });
            const dest = await Wallet.create({ userId: 2, balance: '500.00' });

            const result1 = await transferService.transfer({
                idempotencyKey: 'transfer-1',
                sourceWalletId: source.id,
                destinationWalletId: dest.id,
                amount: '300.00',
            });

            const result2 = await transferService.transfer({
                idempotencyKey: 'transfer-2',
                sourceWalletId: source.id,
                destinationWalletId: dest.id,
                amount: '200.00',
            });

            expect(result1.status).toBe(TransactionStatus.COMPLETED);
            expect(result2.status).toBe(TransactionStatus.COMPLETED);

            const finalSource = await Wallet.findByPk(source.id);
            expect(String(finalSource!.balance)).toBe('500');
        });
    });

    describe('validation', () => {
        it('should reject insufficient funds', async () => {
            const source = await Wallet.create({ userId: 1, balance: '50.00' });
            const dest = await Wallet.create({ userId: 2, balance: '500.00' });

            await expect(
                transferService.transfer({
                    idempotencyKey: 'insufficient',
                    sourceWalletId: source.id,
                    destinationWalletId: dest.id,
                    amount: '100.00',
                })
            ).rejects.toThrow('Insufficient funds');
        });

        it('should reject negative amounts', async () => {
            const source = await Wallet.create({ userId: 1, balance: '1000.00' });
            const dest = await Wallet.create({ userId: 2, balance: '500.00' });

            await expect(
                transferService.transfer({
                    idempotencyKey: 'negative',
                    sourceWalletId: source.id,
                    destinationWalletId: dest.id,
                    amount: '-100.00',
                })
            ).rejects.toThrow('Amount must be positive');
        });

        it('should reject same wallet transfer', async () => {
            const wallet = await Wallet.create({ userId: 1, balance: '1000.00' });

            await expect(
                transferService.transfer({
                    idempotencyKey: 'same-wallet',
                    sourceWalletId: wallet.id,
                    destinationWalletId: wallet.id,
                    amount: '100.00',
                })
            ).rejects.toThrow('Cannot transfer to same wallet');
        });

        it('should reject non-existent wallet', async () => {
            const source = await Wallet.create({ userId: 1, balance: '1000.00' });

            await expect(
                transferService.transfer({
                    idempotencyKey: 'non-existent',
                    sourceWalletId: source.id,
                    destinationWalletId: 99999,
                    amount: '100.00',
                })
            ).rejects.toThrow('Wallet not found');
        });
    });
});
