module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.createTable('ledger', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true,
            },
            transactionId: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'transaction_logs',
                    key: 'id',
                },
            },
            walletId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'wallets',
                    key: 'id',
                },
            },
            entryType: {
                type: Sequelize.ENUM('DEBIT', 'CREDIT'),
                allowNull: false,
            },
            amount: {
                type: Sequelize.DECIMAL(20, 2),
                allowNull: false,
            },
            balanceAfter: {
                type: Sequelize.DECIMAL(20, 2),
                allowNull: false,
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false,
            },
        });

        await queryInterface.addIndex('ledger', ['transactionId']);
        await queryInterface.addIndex('ledger', ['walletId']);
    },

    down: async (queryInterface) => {
        await queryInterface.dropTable('ledger');
    },
};
