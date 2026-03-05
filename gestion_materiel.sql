-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1:3306
-- Généré le : ven. 27 fév. 2026 à 15:00
-- Version du serveur : 8.0.31
-- Version de PHP : 8.0.26

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `gestion_materiel`
--

-- --------------------------------------------------------

--
-- Structure de la table `affectations`
--

DROP TABLE IF EXISTS `affectations`;
CREATE TABLE IF NOT EXISTS `affectations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `materiel_id` int DEFAULT NULL,
  `agent_id` int DEFAULT NULL,
  `projet_id` int DEFAULT NULL,
  `date_affectation` date NOT NULL,
  `created_at` datetime NOT NULL,
  `created_by` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `updated_at` datetime NOT NULL,
  `date_retour` date DEFAULT NULL,
  `statut` enum('en_cours','termine','annule') COLLATE utf8mb4_general_ci DEFAULT 'en_cours',
  `commentaire` text COLLATE utf8mb4_general_ci,
  `pv_reception` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `materiel_id` (`materiel_id`),
  KEY `agent_id` (`agent_id`),
  KEY `projet_id` (`projet_id`)
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déclencheurs `affectations`
--
DROP TRIGGER IF EXISTS `trg_apres_affectation`;
DELIMITER $$
CREATE TRIGGER `trg_apres_affectation` AFTER INSERT ON `affectations` FOR EACH ROW BEGIN
    INSERT INTO historique_mouvements (
        materiel_id, date_mouvement, type_mouvement,
        ancien_agent_id, nouvel_agent_id,
        ancien_projet_id, nouvel_projet_id,
        commentaire, created_by
    ) VALUES (
        NEW.materiel_id, NOW(), 'Affectation',
        NULL, NEW.agent_id,
        NULL, NEW.projet_id,
        'Affectation initiale du matériel', 'system'
    );
END
$$
DELIMITER ;
DROP TRIGGER IF EXISTS `trg_mise_a_jour_affectation`;
DELIMITER $$
CREATE TRIGGER `trg_mise_a_jour_affectation` AFTER UPDATE ON `affectations` FOR EACH ROW BEGIN
    INSERT INTO historique_mouvements (
        materiel_id, date_mouvement, type_mouvement,
        ancien_agent_id, nouvel_agent_id,
        ancien_projet_id, nouvel_projet_id,
        commentaire, created_by
    ) VALUES (
        NEW.materiel_id, NOW(), 'Transfert',
        OLD.agent_id, NEW.agent_id,
        OLD.projet_id, NEW.projet_id,
        'Transfert ou mise à jour de l’affectation', 'system'
    );
END
$$
DELIMITER ;
DROP TRIGGER IF EXISTS `trg_retour_materiel`;
DELIMITER $$
CREATE TRIGGER `trg_retour_materiel` AFTER DELETE ON `affectations` FOR EACH ROW BEGIN
    INSERT INTO historique_mouvements (
        materiel_id, date_mouvement, type_mouvement,
        ancien_agent_id, nouvel_agent_id,
        ancien_projet_id, nouvel_projet_id,
        commentaire, created_by
    ) VALUES (
        OLD.materiel_id, NOW(), 'Retour',
        OLD.agent_id, NULL,
        OLD.projet_id, NULL,
        'Retour du matériel (fin d’affectation)', 'system'
    );
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Structure de la table `affectation_agents`
--

DROP TABLE IF EXISTS `affectation_agents`;
CREATE TABLE IF NOT EXISTS `affectation_agents` (
  `id` int NOT NULL AUTO_INCREMENT,
  `agent_id` int DEFAULT NULL,
  `projet_id` int DEFAULT NULL,
  `date_debut` date DEFAULT NULL,
  `date_fin` date DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `created_by` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `updated_by` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `agent_id` (`agent_id`),
  KEY `projet_id` (`projet_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure de la table `agents`
--

DROP TABLE IF EXISTS `agents`;
CREATE TABLE IF NOT EXISTS `agents` (
  `id` int NOT NULL AUTO_INCREMENT,
  `matricule` varchar(50) COLLATE utf8mb4_general_ci NOT NULL,
  `nom` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `prenom` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `email` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `telephone` varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `fonction_id` int DEFAULT NULL,
  `date_naissance` date DEFAULT NULL,
  `projet_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `matricule` (`matricule`),
  UNIQUE KEY `matricule_2` (`matricule`),
  UNIQUE KEY `matricule_3` (`matricule`),
  UNIQUE KEY `matricule_4` (`matricule`),
  UNIQUE KEY `matricule_5` (`matricule`),
  UNIQUE KEY `matricule_6` (`matricule`),
  UNIQUE KEY `matricule_7` (`matricule`),
  UNIQUE KEY `matricule_8` (`matricule`),
  UNIQUE KEY `matricule_9` (`matricule`),
  UNIQUE KEY `matricule_10` (`matricule`),
  UNIQUE KEY `matricule_11` (`matricule`),
  UNIQUE KEY `matricule_12` (`matricule`),
  UNIQUE KEY `matricule_13` (`matricule`),
  UNIQUE KEY `matricule_14` (`matricule`),
  UNIQUE KEY `matricule_15` (`matricule`),
  UNIQUE KEY `matricule_16` (`matricule`),
  UNIQUE KEY `matricule_17` (`matricule`),
  UNIQUE KEY `matricule_18` (`matricule`),
  UNIQUE KEY `matricule_19` (`matricule`),
  UNIQUE KEY `matricule_20` (`matricule`),
  UNIQUE KEY `matricule_21` (`matricule`),
  UNIQUE KEY `matricule_22` (`matricule`),
  UNIQUE KEY `matricule_23` (`matricule`),
  UNIQUE KEY `matricule_24` (`matricule`),
  UNIQUE KEY `matricule_25` (`matricule`),
  UNIQUE KEY `matricule_26` (`matricule`),
  UNIQUE KEY `matricule_27` (`matricule`),
  UNIQUE KEY `matricule_28` (`matricule`),
  UNIQUE KEY `matricule_29` (`matricule`),
  UNIQUE KEY `matricule_30` (`matricule`),
  UNIQUE KEY `matricule_31` (`matricule`),
  UNIQUE KEY `matricule_32` (`matricule`),
  UNIQUE KEY `matricule_33` (`matricule`),
  UNIQUE KEY `matricule_34` (`matricule`),
  UNIQUE KEY `matricule_35` (`matricule`),
  UNIQUE KEY `matricule_36` (`matricule`),
  UNIQUE KEY `matricule_37` (`matricule`),
  UNIQUE KEY `matricule_38` (`matricule`),
  UNIQUE KEY `matricule_39` (`matricule`),
  UNIQUE KEY `matricule_40` (`matricule`),
  UNIQUE KEY `matricule_41` (`matricule`),
  UNIQUE KEY `matricule_42` (`matricule`),
  UNIQUE KEY `matricule_43` (`matricule`),
  UNIQUE KEY `matricule_44` (`matricule`),
  UNIQUE KEY `matricule_45` (`matricule`),
  UNIQUE KEY `matricule_46` (`matricule`),
  UNIQUE KEY `matricule_47` (`matricule`),
  UNIQUE KEY `matricule_48` (`matricule`),
  UNIQUE KEY `matricule_49` (`matricule`),
  UNIQUE KEY `matricule_50` (`matricule`),
  UNIQUE KEY `matricule_51` (`matricule`),
  UNIQUE KEY `matricule_52` (`matricule`),
  UNIQUE KEY `matricule_53` (`matricule`),
  UNIQUE KEY `matricule_54` (`matricule`),
  UNIQUE KEY `matricule_55` (`matricule`),
  UNIQUE KEY `matricule_56` (`matricule`),
  UNIQUE KEY `matricule_57` (`matricule`),
  UNIQUE KEY `matricule_58` (`matricule`),
  UNIQUE KEY `matricule_59` (`matricule`),
  UNIQUE KEY `matricule_60` (`matricule`),
  UNIQUE KEY `matricule_61` (`matricule`),
  UNIQUE KEY `matricule_62` (`matricule`),
  KEY `fk_fonction` (`fonction_id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `agents`
--

INSERT INTO `agents` (`id`, `matricule`, `nom`, `prenom`, `email`, `telephone`, `created_at`, `updated_at`, `fonction_id`, `date_naissance`, `projet_id`) VALUES
(11, 'M00222', 'TIENDREBEOGO', 'Seydou', 'seydoutiendrebeogo30@gmail.com', '75289642', '2026-02-27 14:18:17', '2026-02-27 14:18:17', 3, '2026-02-11', 8);

-- --------------------------------------------------------

--
-- Structure de la table `etat_materiel`
--

DROP TABLE IF EXISTS `etat_materiel`;
CREATE TABLE IF NOT EXISTS `etat_materiel` (
  `id` int NOT NULL AUTO_INCREMENT,
  `libelle` varchar(50) COLLATE utf8mb4_general_ci NOT NULL,
  `description` text COLLATE utf8mb4_general_ci,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `libelle` (`libelle`),
  UNIQUE KEY `libelle_2` (`libelle`),
  UNIQUE KEY `libelle_3` (`libelle`),
  UNIQUE KEY `libelle_4` (`libelle`),
  UNIQUE KEY `libelle_5` (`libelle`),
  UNIQUE KEY `libelle_6` (`libelle`),
  UNIQUE KEY `libelle_7` (`libelle`),
  UNIQUE KEY `libelle_8` (`libelle`),
  UNIQUE KEY `libelle_9` (`libelle`),
  UNIQUE KEY `libelle_10` (`libelle`),
  UNIQUE KEY `libelle_11` (`libelle`),
  UNIQUE KEY `libelle_12` (`libelle`),
  UNIQUE KEY `libelle_13` (`libelle`),
  UNIQUE KEY `libelle_14` (`libelle`),
  UNIQUE KEY `libelle_15` (`libelle`),
  UNIQUE KEY `libelle_16` (`libelle`),
  UNIQUE KEY `libelle_17` (`libelle`),
  UNIQUE KEY `libelle_18` (`libelle`),
  UNIQUE KEY `libelle_19` (`libelle`),
  UNIQUE KEY `libelle_20` (`libelle`),
  UNIQUE KEY `libelle_21` (`libelle`),
  UNIQUE KEY `libelle_22` (`libelle`),
  UNIQUE KEY `libelle_23` (`libelle`),
  UNIQUE KEY `libelle_24` (`libelle`),
  UNIQUE KEY `libelle_25` (`libelle`),
  UNIQUE KEY `libelle_26` (`libelle`),
  UNIQUE KEY `libelle_27` (`libelle`),
  UNIQUE KEY `libelle_28` (`libelle`),
  UNIQUE KEY `libelle_29` (`libelle`),
  UNIQUE KEY `libelle_30` (`libelle`),
  UNIQUE KEY `libelle_31` (`libelle`),
  UNIQUE KEY `libelle_32` (`libelle`),
  UNIQUE KEY `libelle_33` (`libelle`),
  UNIQUE KEY `libelle_34` (`libelle`),
  UNIQUE KEY `libelle_35` (`libelle`),
  UNIQUE KEY `libelle_36` (`libelle`),
  UNIQUE KEY `libelle_37` (`libelle`),
  UNIQUE KEY `libelle_38` (`libelle`),
  UNIQUE KEY `libelle_39` (`libelle`),
  UNIQUE KEY `libelle_40` (`libelle`),
  UNIQUE KEY `libelle_41` (`libelle`),
  UNIQUE KEY `libelle_42` (`libelle`),
  UNIQUE KEY `libelle_43` (`libelle`),
  UNIQUE KEY `libelle_44` (`libelle`),
  UNIQUE KEY `libelle_45` (`libelle`),
  UNIQUE KEY `libelle_46` (`libelle`),
  UNIQUE KEY `libelle_47` (`libelle`),
  UNIQUE KEY `libelle_48` (`libelle`),
  UNIQUE KEY `libelle_49` (`libelle`),
  UNIQUE KEY `libelle_50` (`libelle`),
  UNIQUE KEY `libelle_51` (`libelle`),
  UNIQUE KEY `libelle_52` (`libelle`),
  UNIQUE KEY `libelle_53` (`libelle`),
  UNIQUE KEY `libelle_54` (`libelle`),
  UNIQUE KEY `libelle_55` (`libelle`),
  UNIQUE KEY `libelle_56` (`libelle`),
  UNIQUE KEY `libelle_57` (`libelle`),
  UNIQUE KEY `libelle_58` (`libelle`),
  UNIQUE KEY `libelle_59` (`libelle`),
  UNIQUE KEY `libelle_60` (`libelle`),
  UNIQUE KEY `libelle_61` (`libelle`),
  UNIQUE KEY `libelle_62` (`libelle`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `etat_materiel`
--

INSERT INTO `etat_materiel` (`id`, `libelle`, `description`, `created_at`, `updated_at`) VALUES
(1, 'neuf', '[value-3]', '0000-00-00 00:00:00', '0000-00-00 00:00:00');

-- --------------------------------------------------------

--
-- Structure de la table `fonction`
--

DROP TABLE IF EXISTS `fonction`;
CREATE TABLE IF NOT EXISTS `fonction` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nom` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `description` text COLLATE utf8mb4_general_ci,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nom` (`nom`),
  UNIQUE KEY `nom_2` (`nom`),
  UNIQUE KEY `nom_3` (`nom`),
  UNIQUE KEY `nom_4` (`nom`),
  UNIQUE KEY `nom_5` (`nom`),
  UNIQUE KEY `nom_6` (`nom`),
  UNIQUE KEY `nom_7` (`nom`),
  UNIQUE KEY `nom_8` (`nom`),
  UNIQUE KEY `nom_9` (`nom`),
  UNIQUE KEY `nom_10` (`nom`),
  UNIQUE KEY `nom_11` (`nom`),
  UNIQUE KEY `nom_12` (`nom`),
  UNIQUE KEY `nom_13` (`nom`),
  UNIQUE KEY `nom_14` (`nom`),
  UNIQUE KEY `nom_15` (`nom`),
  UNIQUE KEY `nom_16` (`nom`),
  UNIQUE KEY `nom_17` (`nom`),
  UNIQUE KEY `nom_18` (`nom`),
  UNIQUE KEY `nom_19` (`nom`),
  UNIQUE KEY `nom_20` (`nom`),
  UNIQUE KEY `nom_21` (`nom`),
  UNIQUE KEY `nom_22` (`nom`),
  UNIQUE KEY `nom_23` (`nom`),
  UNIQUE KEY `nom_24` (`nom`),
  UNIQUE KEY `nom_25` (`nom`),
  UNIQUE KEY `nom_26` (`nom`),
  UNIQUE KEY `nom_27` (`nom`),
  UNIQUE KEY `nom_28` (`nom`),
  UNIQUE KEY `nom_29` (`nom`),
  UNIQUE KEY `nom_30` (`nom`),
  UNIQUE KEY `nom_31` (`nom`),
  UNIQUE KEY `nom_32` (`nom`),
  UNIQUE KEY `nom_33` (`nom`),
  UNIQUE KEY `nom_34` (`nom`),
  UNIQUE KEY `nom_35` (`nom`),
  UNIQUE KEY `nom_36` (`nom`),
  UNIQUE KEY `nom_37` (`nom`),
  UNIQUE KEY `nom_38` (`nom`),
  UNIQUE KEY `nom_39` (`nom`),
  UNIQUE KEY `nom_40` (`nom`),
  UNIQUE KEY `nom_41` (`nom`),
  UNIQUE KEY `nom_42` (`nom`),
  UNIQUE KEY `nom_43` (`nom`),
  UNIQUE KEY `nom_44` (`nom`),
  UNIQUE KEY `nom_45` (`nom`),
  UNIQUE KEY `nom_46` (`nom`),
  UNIQUE KEY `nom_47` (`nom`),
  UNIQUE KEY `nom_48` (`nom`),
  UNIQUE KEY `nom_49` (`nom`),
  UNIQUE KEY `nom_50` (`nom`),
  UNIQUE KEY `nom_51` (`nom`),
  UNIQUE KEY `nom_52` (`nom`),
  UNIQUE KEY `nom_53` (`nom`),
  UNIQUE KEY `nom_54` (`nom`),
  UNIQUE KEY `nom_55` (`nom`),
  UNIQUE KEY `nom_56` (`nom`),
  UNIQUE KEY `nom_57` (`nom`),
  UNIQUE KEY `nom_58` (`nom`),
  UNIQUE KEY `nom_59` (`nom`),
  UNIQUE KEY `nom_60` (`nom`),
  UNIQUE KEY `nom_61` (`nom`),
  UNIQUE KEY `nom_62` (`nom`),
  UNIQUE KEY `nom_63` (`nom`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `fonction`
--

INSERT INTO `fonction` (`id`, `nom`, `description`, `created_at`, `updated_at`) VALUES
(1, 'Administrateur', NULL, '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(2, 'Agent de sécurité', NULL, '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(3, 'Comptable', NULL, '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(4, 'Technicien', NULL, '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(5, 'Autre', NULL, '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(6, 'sxxx', NULL, '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(7, 'vefvdc', NULL, '0000-00-00 00:00:00', '0000-00-00 00:00:00'),
(8, 'dg', NULL, '2026-02-23 09:49:11', '2026-02-23 09:49:11');

-- --------------------------------------------------------

--
-- Structure de la table `historique_mouvements`
--

DROP TABLE IF EXISTS `historique_mouvements`;
CREATE TABLE IF NOT EXISTS `historique_mouvements` (
  `id` int NOT NULL AUTO_INCREMENT,
  `materiel_id` int NOT NULL,
  `date_mouvement` datetime DEFAULT NULL,
  `type_mouvement` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `ancien_agent_id` int DEFAULT NULL,
  `nouvel_agent_id` int DEFAULT NULL,
  `ancien_projet_id` int DEFAULT NULL,
  `nouvel_projet_id` int DEFAULT NULL,
  `commentaire` text COLLATE utf8mb4_general_ci,
  `created_by` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `materiel_id` (`materiel_id`),
  KEY `ancien_agent_id` (`ancien_agent_id`),
  KEY `nouvel_agent_id` (`nouvel_agent_id`),
  KEY `ancien_projet_id` (`ancien_projet_id`),
  KEY `nouvel_projet_id` (`nouvel_projet_id`)
) ENGINE=InnoDB AUTO_INCREMENT=37 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure de la table `localisations`
--

DROP TABLE IF EXISTS `localisations`;
CREATE TABLE IF NOT EXISTS `localisations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nom` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `adresse` varchar(200) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `ville` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `pays` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_general_ci,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `localisations`
--

INSERT INTO `localisations` (`id`, `nom`, `adresse`, `ville`, `pays`, `description`, `created_at`, `updated_at`) VALUES
(6, 'pdce', '0011', 'oua', 'bf', 'ras', '2026-02-25 16:33:21', '2026-02-25 16:33:21');

-- --------------------------------------------------------

--
-- Structure de la table `marques`
--

DROP TABLE IF EXISTS `marques`;
CREATE TABLE IF NOT EXISTS `marques` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nom` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nom` (`nom`),
  UNIQUE KEY `nom_2` (`nom`),
  UNIQUE KEY `nom_3` (`nom`),
  UNIQUE KEY `nom_4` (`nom`),
  UNIQUE KEY `nom_5` (`nom`),
  UNIQUE KEY `nom_6` (`nom`),
  UNIQUE KEY `nom_7` (`nom`),
  UNIQUE KEY `nom_8` (`nom`),
  UNIQUE KEY `nom_9` (`nom`),
  UNIQUE KEY `nom_10` (`nom`),
  UNIQUE KEY `nom_11` (`nom`),
  UNIQUE KEY `nom_12` (`nom`),
  UNIQUE KEY `nom_13` (`nom`),
  UNIQUE KEY `nom_14` (`nom`),
  UNIQUE KEY `nom_15` (`nom`),
  UNIQUE KEY `nom_16` (`nom`),
  UNIQUE KEY `nom_17` (`nom`),
  UNIQUE KEY `nom_18` (`nom`),
  UNIQUE KEY `nom_19` (`nom`),
  UNIQUE KEY `nom_20` (`nom`),
  UNIQUE KEY `nom_21` (`nom`),
  UNIQUE KEY `nom_22` (`nom`),
  UNIQUE KEY `nom_23` (`nom`),
  UNIQUE KEY `nom_24` (`nom`),
  UNIQUE KEY `nom_25` (`nom`),
  UNIQUE KEY `nom_26` (`nom`),
  UNIQUE KEY `nom_27` (`nom`),
  UNIQUE KEY `nom_28` (`nom`),
  UNIQUE KEY `nom_29` (`nom`),
  UNIQUE KEY `nom_30` (`nom`),
  UNIQUE KEY `nom_31` (`nom`),
  UNIQUE KEY `nom_32` (`nom`),
  UNIQUE KEY `nom_33` (`nom`),
  UNIQUE KEY `nom_34` (`nom`),
  UNIQUE KEY `nom_35` (`nom`),
  UNIQUE KEY `nom_36` (`nom`),
  UNIQUE KEY `nom_37` (`nom`),
  UNIQUE KEY `nom_38` (`nom`),
  UNIQUE KEY `nom_39` (`nom`),
  UNIQUE KEY `nom_40` (`nom`),
  UNIQUE KEY `nom_41` (`nom`),
  UNIQUE KEY `nom_42` (`nom`),
  UNIQUE KEY `nom_43` (`nom`),
  UNIQUE KEY `nom_44` (`nom`),
  UNIQUE KEY `nom_45` (`nom`),
  UNIQUE KEY `nom_46` (`nom`),
  UNIQUE KEY `nom_47` (`nom`),
  UNIQUE KEY `nom_48` (`nom`),
  UNIQUE KEY `nom_49` (`nom`),
  UNIQUE KEY `nom_50` (`nom`),
  UNIQUE KEY `nom_51` (`nom`),
  UNIQUE KEY `nom_52` (`nom`),
  UNIQUE KEY `nom_53` (`nom`),
  UNIQUE KEY `nom_54` (`nom`),
  UNIQUE KEY `nom_55` (`nom`),
  UNIQUE KEY `nom_56` (`nom`),
  UNIQUE KEY `nom_57` (`nom`),
  UNIQUE KEY `nom_58` (`nom`),
  UNIQUE KEY `nom_59` (`nom`),
  UNIQUE KEY `nom_60` (`nom`),
  UNIQUE KEY `nom_61` (`nom`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `marques`
--

INSERT INTO `marques` (`id`, `nom`, `created_at`, `updated_at`) VALUES
(4, 'HP', '2026-02-26 14:33:11', '2026-02-26 14:33:11');

-- --------------------------------------------------------

--
-- Structure de la table `materiels`
--

DROP TABLE IF EXISTS `materiels`;
CREATE TABLE IF NOT EXISTS `materiels` (
  `id` int NOT NULL AUTO_INCREMENT,
  `libelle` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `numero_serie` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `type_id` int DEFAULT NULL,
  `id_projet` int DEFAULT NULL,
  `etat_id` int DEFAULT NULL,
  `localisation_id` int DEFAULT NULL,
  `date_acquisition` date DEFAULT NULL,
  `valeur` decimal(10,2) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `marque_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `numero_serie` (`numero_serie`),
  UNIQUE KEY `numero_serie_2` (`numero_serie`),
  UNIQUE KEY `numero_serie_3` (`numero_serie`),
  UNIQUE KEY `numero_serie_4` (`numero_serie`),
  UNIQUE KEY `numero_serie_5` (`numero_serie`),
  UNIQUE KEY `numero_serie_6` (`numero_serie`),
  UNIQUE KEY `numero_serie_7` (`numero_serie`),
  UNIQUE KEY `numero_serie_8` (`numero_serie`),
  UNIQUE KEY `numero_serie_9` (`numero_serie`),
  UNIQUE KEY `numero_serie_10` (`numero_serie`),
  UNIQUE KEY `numero_serie_11` (`numero_serie`),
  UNIQUE KEY `numero_serie_12` (`numero_serie`),
  UNIQUE KEY `numero_serie_13` (`numero_serie`),
  UNIQUE KEY `numero_serie_14` (`numero_serie`),
  UNIQUE KEY `numero_serie_15` (`numero_serie`),
  UNIQUE KEY `numero_serie_16` (`numero_serie`),
  UNIQUE KEY `numero_serie_17` (`numero_serie`),
  UNIQUE KEY `numero_serie_18` (`numero_serie`),
  UNIQUE KEY `numero_serie_19` (`numero_serie`),
  UNIQUE KEY `numero_serie_20` (`numero_serie`),
  UNIQUE KEY `numero_serie_21` (`numero_serie`),
  UNIQUE KEY `numero_serie_22` (`numero_serie`),
  UNIQUE KEY `numero_serie_23` (`numero_serie`),
  UNIQUE KEY `numero_serie_24` (`numero_serie`),
  UNIQUE KEY `numero_serie_25` (`numero_serie`),
  UNIQUE KEY `numero_serie_26` (`numero_serie`),
  UNIQUE KEY `numero_serie_27` (`numero_serie`),
  UNIQUE KEY `numero_serie_28` (`numero_serie`),
  UNIQUE KEY `numero_serie_29` (`numero_serie`),
  UNIQUE KEY `numero_serie_30` (`numero_serie`),
  UNIQUE KEY `numero_serie_31` (`numero_serie`),
  UNIQUE KEY `numero_serie_32` (`numero_serie`),
  UNIQUE KEY `numero_serie_33` (`numero_serie`),
  UNIQUE KEY `numero_serie_34` (`numero_serie`),
  UNIQUE KEY `numero_serie_35` (`numero_serie`),
  UNIQUE KEY `numero_serie_36` (`numero_serie`),
  UNIQUE KEY `numero_serie_37` (`numero_serie`),
  UNIQUE KEY `numero_serie_38` (`numero_serie`),
  UNIQUE KEY `numero_serie_39` (`numero_serie`),
  UNIQUE KEY `numero_serie_40` (`numero_serie`),
  UNIQUE KEY `numero_serie_41` (`numero_serie`),
  UNIQUE KEY `numero_serie_42` (`numero_serie`),
  UNIQUE KEY `numero_serie_43` (`numero_serie`),
  UNIQUE KEY `numero_serie_44` (`numero_serie`),
  UNIQUE KEY `numero_serie_45` (`numero_serie`),
  UNIQUE KEY `numero_serie_46` (`numero_serie`),
  UNIQUE KEY `numero_serie_47` (`numero_serie`),
  UNIQUE KEY `numero_serie_48` (`numero_serie`),
  UNIQUE KEY `numero_serie_49` (`numero_serie`),
  UNIQUE KEY `numero_serie_50` (`numero_serie`),
  UNIQUE KEY `numero_serie_51` (`numero_serie`),
  UNIQUE KEY `numero_serie_52` (`numero_serie`),
  UNIQUE KEY `numero_serie_53` (`numero_serie`),
  UNIQUE KEY `numero_serie_54` (`numero_serie`),
  UNIQUE KEY `numero_serie_55` (`numero_serie`),
  UNIQUE KEY `numero_serie_56` (`numero_serie`),
  UNIQUE KEY `numero_serie_57` (`numero_serie`),
  UNIQUE KEY `numero_serie_58` (`numero_serie`),
  KEY `type_id` (`type_id`),
  KEY `projet_id` (`id_projet`),
  KEY `etat_id` (`etat_id`),
  KEY `localisation_id` (`localisation_id`),
  KEY `marque_id` (`marque_id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déclencheurs `materiels`
--
DROP TRIGGER IF EXISTS `trg_mise_hors_service`;
DELIMITER $$
CREATE TRIGGER `trg_mise_hors_service` AFTER UPDATE ON `materiels` FOR EACH ROW BEGIN
    IF OLD.etat_id <> (SELECT id FROM etat_materiel WHERE libelle='hors service')
       AND NEW.etat_id = (SELECT id FROM etat_materiel WHERE libelle='hors service') THEN
        INSERT INTO historique_mouvements (
            materiel_id, date_mouvement, type_mouvement,
            ancien_agent_id, nouvel_agent_id,
            ancien_projet_id, nouvel_projet_id,
            commentaire, created_by
        ) VALUES (
            NEW.id, NOW(), 'Mise hors service',
            NULL, NULL,
            NULL, NULL,
            'Le matériel a été mis hors service', 'system'
        );
    END IF;
END
$$
DELIMITER ;
DROP TRIGGER IF EXISTS `trg_reparation_materiel`;
DELIMITER $$
CREATE TRIGGER `trg_reparation_materiel` AFTER UPDATE ON `materiels` FOR EACH ROW BEGIN
    IF OLD.etat_id <> (SELECT id FROM etat_materiel WHERE libelle='en réparation')
       AND NEW.etat_id = (SELECT id FROM etat_materiel WHERE libelle='en réparation') THEN
        INSERT INTO historique_mouvements (
            materiel_id, date_mouvement, type_mouvement,
            ancien_agent_id, nouvel_agent_id,
            ancien_projet_id, nouvel_projet_id,
            commentaire, created_by
        ) VALUES (
            NEW.id, NOW(), 'Réparation',
            NULL, NULL,
            NULL, NULL,
            'Le matériel a été envoyé en réparation', 'system'
        );
    END IF;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Structure de la table `projets`
--

DROP TABLE IF EXISTS `projets`;
CREATE TABLE IF NOT EXISTS `projets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nom` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `description` text COLLATE utf8mb4_general_ci,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `date_debut` date NOT NULL,
  `date_fin` date NOT NULL,
  `statut` enum('en_cours','termine','suspendu','annule') COLLATE utf8mb4_general_ci DEFAULT 'en_cours',
  `budget` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `projets`
--

INSERT INTO `projets` (`id`, `nom`, `description`, `created_at`, `updated_at`, `date_debut`, `date_fin`, `statut`, `budget`) VALUES
(7, 'PDCEL1', 'ras', '2026-02-27 12:11:26', '2026-02-27 12:11:26', '2026-02-27', '2026-02-28', 'en_cours', '100000.00'),
(8, 'test2', 'ras', '2026-02-27 13:23:24', '2026-02-27 13:23:24', '2026-02-27', '2026-02-28', 'en_cours', '102222.00');

-- --------------------------------------------------------

--
-- Structure de la table `pv_reception`
--

DROP TABLE IF EXISTS `pv_reception`;
CREATE TABLE IF NOT EXISTS `pv_reception` (
  `id` int NOT NULL AUTO_INCREMENT,
  `numero_marche` varchar(50) COLLATE utf8mb4_general_ci NOT NULL,
  `objet` text COLLATE utf8mb4_general_ci NOT NULL,
  `date_reception` date NOT NULL,
  `lieu` varchar(200) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `observations` text COLLATE utf8mb4_general_ci,
  `fichier` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `projet_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `projet_id` (`projet_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure de la table `pv_reception_affectations`
--

DROP TABLE IF EXISTS `pv_reception_affectations`;
CREATE TABLE IF NOT EXISTS `pv_reception_affectations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `affectation_id` int NOT NULL,
  `nom_fichier` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `chemin_fichier` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `taille_fichier` int NOT NULL,
  `type_mime` varchar(255) COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'application/pdf',
  `date_upload` datetime NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `pv_reception_affectations_affectation_id` (`affectation_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure de la table `sequelizemeta`
--

DROP TABLE IF EXISTS `sequelizemeta`;
CREATE TABLE IF NOT EXISTS `sequelizemeta` (
  `name` varchar(255) COLLATE utf8mb3_unicode_ci NOT NULL,
  PRIMARY KEY (`name`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;

--
-- Déchargement des données de la table `sequelizemeta`
--

INSERT INTO `sequelizemeta` (`name`) VALUES
('20240224-create-pv-reception-affectations.js');

-- --------------------------------------------------------

--
-- Structure de la table `types_materiel`
--

DROP TABLE IF EXISTS `types_materiel`;
CREATE TABLE IF NOT EXISTS `types_materiel` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nom` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nom` (`nom`),
  UNIQUE KEY `nom_2` (`nom`),
  UNIQUE KEY `nom_3` (`nom`),
  UNIQUE KEY `nom_4` (`nom`),
  UNIQUE KEY `nom_5` (`nom`),
  UNIQUE KEY `nom_6` (`nom`),
  UNIQUE KEY `nom_7` (`nom`),
  UNIQUE KEY `nom_8` (`nom`),
  UNIQUE KEY `nom_9` (`nom`),
  UNIQUE KEY `nom_10` (`nom`),
  UNIQUE KEY `nom_11` (`nom`),
  UNIQUE KEY `nom_12` (`nom`),
  UNIQUE KEY `nom_13` (`nom`),
  UNIQUE KEY `nom_14` (`nom`),
  UNIQUE KEY `nom_15` (`nom`),
  UNIQUE KEY `nom_16` (`nom`),
  UNIQUE KEY `nom_17` (`nom`),
  UNIQUE KEY `nom_18` (`nom`),
  UNIQUE KEY `nom_19` (`nom`),
  UNIQUE KEY `nom_20` (`nom`),
  UNIQUE KEY `nom_21` (`nom`),
  UNIQUE KEY `nom_22` (`nom`),
  UNIQUE KEY `nom_23` (`nom`),
  UNIQUE KEY `nom_24` (`nom`),
  UNIQUE KEY `nom_25` (`nom`),
  UNIQUE KEY `nom_26` (`nom`),
  UNIQUE KEY `nom_27` (`nom`),
  UNIQUE KEY `nom_28` (`nom`),
  UNIQUE KEY `nom_29` (`nom`),
  UNIQUE KEY `nom_30` (`nom`),
  UNIQUE KEY `nom_31` (`nom`),
  UNIQUE KEY `nom_32` (`nom`),
  UNIQUE KEY `nom_33` (`nom`),
  UNIQUE KEY `nom_34` (`nom`),
  UNIQUE KEY `nom_35` (`nom`),
  UNIQUE KEY `nom_36` (`nom`),
  UNIQUE KEY `nom_37` (`nom`),
  UNIQUE KEY `nom_38` (`nom`),
  UNIQUE KEY `nom_39` (`nom`),
  UNIQUE KEY `nom_40` (`nom`),
  UNIQUE KEY `nom_41` (`nom`),
  UNIQUE KEY `nom_42` (`nom`),
  UNIQUE KEY `nom_43` (`nom`),
  UNIQUE KEY `nom_44` (`nom`),
  UNIQUE KEY `nom_45` (`nom`),
  UNIQUE KEY `nom_46` (`nom`),
  UNIQUE KEY `nom_47` (`nom`),
  UNIQUE KEY `nom_48` (`nom`),
  UNIQUE KEY `nom_49` (`nom`),
  UNIQUE KEY `nom_50` (`nom`),
  UNIQUE KEY `nom_51` (`nom`),
  UNIQUE KEY `nom_52` (`nom`),
  UNIQUE KEY `nom_53` (`nom`),
  UNIQUE KEY `nom_54` (`nom`),
  UNIQUE KEY `nom_55` (`nom`),
  UNIQUE KEY `nom_56` (`nom`),
  UNIQUE KEY `nom_57` (`nom`),
  UNIQUE KEY `nom_58` (`nom`),
  UNIQUE KEY `nom_59` (`nom`),
  UNIQUE KEY `nom_60` (`nom`),
  UNIQUE KEY `nom_61` (`nom`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `types_materiel`
--

INSERT INTO `types_materiel` (`id`, `nom`, `created_at`, `updated_at`) VALUES
(1, 'imprimantes', '2026-01-18 10:50:43', '2026-01-18 10:50:43'),
(2, 'ecran', '2026-01-18 10:51:15', '2026-01-18 10:51:15');

-- --------------------------------------------------------

--
-- Structure de la table `users`
--

DROP TABLE IF EXISTS `users`;
CREATE TABLE IF NOT EXISTS `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) COLLATE utf8mb4_general_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `email` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `role` enum('admin','user','manager') COLLATE utf8mb4_general_ci DEFAULT 'user',
  `nom` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `prenom` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `actif` tinyint(1) DEFAULT '1',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `users`
--

INSERT INTO `users` (`id`, `username`, `password`, `email`, `role`, `nom`, `prenom`, `actif`, `created_at`, `updated_at`) VALUES
(1, 'admin', '$2b$10$KycneL5RBIXzpYXzrWF4ju1wMst3NDfPOaSlTiMBB6da1FZPAm75.', 'admin@test.com', 'admin', NULL, NULL, 1, '2026-02-23 15:57:15', '2026-02-23 15:57:15');

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `affectations`
--
ALTER TABLE `affectations`
  ADD CONSTRAINT `affectations_ibfk_172` FOREIGN KEY (`materiel_id`) REFERENCES `materiels` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `affectations_ibfk_173` FOREIGN KEY (`agent_id`) REFERENCES `agents` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `affectations_ibfk_174` FOREIGN KEY (`projet_id`) REFERENCES `projets` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Contraintes pour la table `affectation_agents`
--
ALTER TABLE `affectation_agents`
  ADD CONSTRAINT `affectation_agents_ibfk_1` FOREIGN KEY (`agent_id`) REFERENCES `agents` (`id`),
  ADD CONSTRAINT `affectation_agents_ibfk_2` FOREIGN KEY (`projet_id`) REFERENCES `projets` (`id`);

--
-- Contraintes pour la table `agents`
--
ALTER TABLE `agents`
  ADD CONSTRAINT `agents_ibfk_1` FOREIGN KEY (`fonction_id`) REFERENCES `fonction` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Contraintes pour la table `historique_mouvements`
--
ALTER TABLE `historique_mouvements`
  ADD CONSTRAINT `historique_mouvements_ibfk_286` FOREIGN KEY (`materiel_id`) REFERENCES `materiels` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `historique_mouvements_ibfk_287` FOREIGN KEY (`ancien_agent_id`) REFERENCES `agents` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `historique_mouvements_ibfk_288` FOREIGN KEY (`nouvel_agent_id`) REFERENCES `agents` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `historique_mouvements_ibfk_289` FOREIGN KEY (`ancien_projet_id`) REFERENCES `projets` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `historique_mouvements_ibfk_290` FOREIGN KEY (`nouvel_projet_id`) REFERENCES `projets` (`id`) ON UPDATE CASCADE;

--
-- Contraintes pour la table `materiels`
--
ALTER TABLE `materiels`
  ADD CONSTRAINT `materiels_ibfk_285` FOREIGN KEY (`type_id`) REFERENCES `types_materiel` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `materiels_ibfk_286` FOREIGN KEY (`id_projet`) REFERENCES `projets` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `materiels_ibfk_287` FOREIGN KEY (`etat_id`) REFERENCES `etat_materiel` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `materiels_ibfk_288` FOREIGN KEY (`localisation_id`) REFERENCES `localisations` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `materiels_ibfk_289` FOREIGN KEY (`marque_id`) REFERENCES `marques` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Contraintes pour la table `pv_reception`
--
ALTER TABLE `pv_reception`
  ADD CONSTRAINT `pv_reception_ibfk_1` FOREIGN KEY (`projet_id`) REFERENCES `projets` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Contraintes pour la table `pv_reception_affectations`
--
ALTER TABLE `pv_reception_affectations`
  ADD CONSTRAINT `pv_reception_affectations_ibfk_1` FOREIGN KEY (`affectation_id`) REFERENCES `affectations` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
