module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.createTable('interest_accruals', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true,
            },
            accountId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'accounts',
                    key: 'id',
                },
            },
            accrualDate: {
                type: Sequelize.DATEONLY,
                allowNull: false,
            },
            principal: {
                type: Sequelize.DECIMAL(20, 2),
                allowNull: false,
            },
            rate: {
                type: Sequelize.DECIMAL(5, 2),
                allowNull: false,
            },
            interestAmount: {
                type: Sequelize.DECIMAL(20, 10),
                allowNull: false,
            },
            daysInYear: {
                type: Sequelize.INTEGER,
                allowNull: false,
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false,
            },
        });

        await queryInterface.addIndex('interest_accruals', ['accountId']);
        await queryInterface.addIndex('interest_accruals', ['accrualDate']);
        await queryInterface.addIndex('interest_accruals', ['accountId', 'accrualDate'], {
            unique: true,
        });
    },

    down: async (queryInterface) => {
        await queryInterface.dropTable('interest_accruals');
    },
};
