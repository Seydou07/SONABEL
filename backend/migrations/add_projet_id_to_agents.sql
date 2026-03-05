-- Ajouter la colonne projet_id à la table agents
ALTER TABLE agents ADD COLUMN projet_id INT NULL;

-- Ajouter la contrainte de clé étrangère
ALTER TABLE agents ADD CONSTRAINT fk_agents_projet 
FOREIGN KEY (projet_id) REFERENCES projets(id) ON DELETE SET NULL;
