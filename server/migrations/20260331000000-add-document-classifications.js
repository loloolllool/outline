"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("document_classifications", {
      id: {
        type: Sequelize.UUID,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      documentId: {
        type: Sequelize.UUID,
        allowNull: false,
        unique: true,
        references: {
          model: "documents",
          key: "id",
        },
        onDelete: "CASCADE",
      },
      level: {
        type: Sequelize.ENUM("public", "internal", "restricted", "secret"),
        allowNull: false,
        defaultValue: "internal",
      },
      createdById: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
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

    await queryInterface.addIndex("document_classifications", ["documentId"], {
      unique: true,
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable("document_classifications");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_document_classifications_level";'
    );
  },
};
