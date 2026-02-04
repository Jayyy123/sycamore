module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.createTable('accounts', {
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
            principal: {
                type: Sequelize.DECIMAL(20, 2),
                allowNull: false,
                defaultValue: '0.00',
            },
            interestRate: {
                type: Sequelize.DECIMAL(5, 2),
                allowNull: false,
                defaultValue: '27.50',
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

        await queryInterface.addIndex('accounts', ['userId']);
    },

    down: async (queryInterface) => {
        await queryInterface.dropTable('accounts');
    },
};
