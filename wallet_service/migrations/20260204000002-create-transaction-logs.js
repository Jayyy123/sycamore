module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.createTable('transaction_logs', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                primaryKey: true,
            },
            idempotencyKey: {
                type: Sequelize.STRING,
                allowNull: false,
                unique: true,
            },
            sourceWalletId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'wallets',
                    key: 'id',
                },
            },
            destinationWalletId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'wallets',
                    key: 'id',
                },
            },
            amount: {
                type: Sequelize.DECIMAL(20, 2),
                allowNull: false,
            },
            status: {
                type: Sequelize.ENUM('PENDING', 'COMPLETED', 'FAILED'),
                allowNull: false,
                defaultValue: 'PENDING',
            },
            metadata: {
                type: Sequelize.JSONB,
                allowNull: true,
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false,
            },
            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false,
            },
        });

        await queryInterface.addIndex('transaction_logs', ['idempotencyKey']);
        await queryInterface.addIndex('transaction_logs', ['sourceWalletId']);
        await queryInterface.addIndex('transaction_logs', ['destinationWalletId']);
    },

    down: async (queryInterface) => {
        await queryInterface.dropTable('transaction_logs');
    },
};
