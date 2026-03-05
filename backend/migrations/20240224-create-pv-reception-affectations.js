'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      await queryInterface.createTable('pv_reception_affectations', {
        id: {
          type: Sequelize.INTEGER,
          primaryKey: true,
          autoIncrement: true
        },
        affectation_id: {
          type: Sequelize.INTEGER,
          allowNull: false,
          references: {
            model: 'affectations',
            key: 'id'
          },
          onDelete: 'CASCADE'
        },
        nom_fichier: {
          type: Sequelize.STRING,
          allowNull: false
        },
        chemin_fichier: {
          type: Sequelize.STRING,
          allowNull: false
        },
        taille_fichier: {
          type: Sequelize.INTEGER,
          allowNull: false
        },
        type_mime: {
          type: Sequelize.STRING,
          allowNull: false,
          defaultValue: 'application/pdf'
        },
        date_upload: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
        },
        created_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
        },
        updated_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
        }
      });

      // Ajout de l'index sur affectation_id
      await queryInterface.addIndex('pv_reception_affectations', ['affectation_id']);
      
      console.log('Table pv_reception_affectations créée avec succès');
    } catch (error) {
      console.error('Erreur lors de la création de la table pv_reception_affectations:', error);
      throw error;
    }
  },

  down: async (queryInterface, Sequelize) => {
    try {
      await queryInterface.dropTable('pv_reception_affectations');
      console.log('Table pv_reception_affectations supprimée avec succès');
    } catch (error) {
      console.error('Erreur lors de la suppression de la table pv_reception_affectations:', error);
      throw error;
    }
  }
};
