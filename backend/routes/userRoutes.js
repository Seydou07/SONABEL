const express = require('express');
const router = express.Router();
const { User } = require('../models');
const bcrypt = require('bcryptjs');
const { protect, admin } = require('../middleware/authMiddleware');

router.use(protect);
router.use(admin);

// GET tous les utilisateurs
router.get('/', async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ['password'] },
            order: [['created_at', 'DESC']]
        });
        res.json(users);
    } catch (error) {
        console.error('Erreur récupération utilisateurs:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des utilisateurs' });
    }
});

// GET un utilisateur par ID
router.get('/:id', async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id, {
            attributes: { exclude: ['password'] }
        });
        if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la récupération' });
    }
});

// POST créer un utilisateur
router.post('/', async (req, res) => {
    try {
        const { username, password, email, nom, prenom, role } = req.body;

        const existing = await User.findOne({ where: { username } });
        if (existing) {
            return res.status(400).json({ message: "Ce nom d'utilisateur existe déjà" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            username,
            password: hashedPassword,
            email,
            nom,
            prenom,
            role: role || 'user',
            projet_id: req.body.projet_id || null
        });

        res.status(201).json({
            id: user.id,
            username: user.username,
            email: user.email,
            nom: user.nom,
            prenom: user.prenom,
            role: user.role,
            actif: user.actif,
            projet_id: user.projet_id
        });
    } catch (error) {
        console.error('Erreur création utilisateur:', error);
        res.status(500).json({ message: "Erreur lors de la création de l'utilisateur" });
    }
});

// PUT modifier un utilisateur
router.put('/:id', async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });

        const { username, password, email, nom, prenom, role, actif, projet_id } = req.body;

        const updateData = { username, email, nom, prenom, role, actif, projet_id };
        if (password && password.trim() !== '') {
            updateData.password = await bcrypt.hash(password, 10);
        }

        await user.update(updateData);

        res.json({
            id: user.id,
            username: user.username,
            email: user.email,
            nom: user.nom,
            prenom: user.prenom,
            role: user.role,
            actif: user.actif,
            projet_id: user.projet_id
        });
    } catch (error) {
        console.error('Erreur modification utilisateur:', error);
        res.status(500).json({ message: "Erreur lors de la modification" });
    }
});

// DELETE supprimer un utilisateur
router.delete('/:id', async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });

        await user.destroy();
        res.json({ message: 'Utilisateur supprimé avec succès' });
    } catch (error) {
        console.error('Erreur suppression utilisateur:', error);
        res.status(500).json({ message: "Erreur lors de la suppression" });
    }
});

module.exports = router;
