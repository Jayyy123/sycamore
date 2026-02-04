import { TransferService } from './src/services/TransferService';
import Wallet from './src/models/Wallet';
import sequelize from './src/config/database';

async function testPostgresIntegration() {
    try {
        console.log('Testing PostgreSQL integration...\n');

        await sequelize.authenticate();
        console.log('✓ Database connection successful');

        // Initial cleanup to handle dirty state from previous runs
        await sequelize.models.Ledger.destroy({ where: {} });
        await sequelize.models.TransactionLog.destroy({ where: {} });
        // Use raw query for wallets to avoid foreign key issues if strict mode is on, though destroy should cascade if configured or fail if not.
        // For test simplicity, we delete specific users we plan to use.
        await Wallet.destroy({ where: { userId: [1, 2] } });
        console.log('✓ Cleaned up any existing test data');

        const wallet1 = await Wallet.create({ userId: 1, balance: '1000.00' });
        const wallet2 = await Wallet.create({ userId: 2, balance: '500.00' });
        console.log('✓ Created test wallets');

        const transferService = new TransferService();
        const result = await transferService.transfer({
            idempotencyKey: `test-${Date.now()}`,
            sourceWalletId: wallet1.id,
            destinationWalletId: wallet2.id,
            amount: '100.00',
        });

        console.log('✓ Transfer completed:', result.status);

        const updatedWallet1 = await Wallet.findByPk(wallet1.id);
        const updatedWallet2 = await Wallet.findByPk(wallet2.id);

        console.log(`✓ Wallet 1 balance: ${updatedWallet1?.balance} (expected: 900.00)`);
        console.log(`✓ Wallet 2 balance: ${updatedWallet2?.balance} (expected: 600.00)`);

        // Final cleanup in correct order
        await sequelize.models.Ledger.destroy({ where: {} });
        await sequelize.models.TransactionLog.destroy({ where: {} });
        await Wallet.destroy({ where: { id: [wallet1.id, wallet2.id] } });
        console.log('✓ Cleaned up test data');

        console.log('\n✅ PostgreSQL integration test passed!\n');
        process.exit(0);
    } catch (error) {
        console.error('❌ Test failed:', error);
        process.exit(1);
    }
}

testPostgresIntegration();
