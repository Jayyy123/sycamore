module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.createTable('wallets', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true,
            },
            userId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                unique: true,
            },
            balance: {
                type: Sequelize.DECIMAL(20, 2),
                allowNull: false,
                defaultValue: '0.00',
            },
            version: {
                type: Sequelize.INTEGER,
                allowNull: false,
                defaultValue: 0,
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

        await queryInterface.addIndex('wallets', ['userId']);
    },

    down: async (queryInterface) => {
        await queryInterface.dropTable('wallets');
    },
};
