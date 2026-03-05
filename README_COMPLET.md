


# 📋 GUIDE COMPLET DE L'APPLICATION DE GESTION DE MATÉRIEL

## 🎯 **À QUI S'ADRESSE CE GUIDE ?**

Ce guide est écrit pour **toute personne** qui découvre l'application pour la première fois. 
Pas besoin d'être expert en informatique pour comprendre !

---

## 🏢 **QU'EST-CE QUE CETTE APPLICATION ?**

Imaginez que vous gérez le **parc informatique** d'une entreprise :
- 🖥️ Ordinateurs portables
- 📱 Téléphones
- 🖨️ Imprimantes
- ⌨️ Claviers
- 🖱️ Souris
- 📊 Écrans

Cette application vous permet de savoir **QUI a QUOI**, **QUAND**, et **OÙ**.

---

## 🚀 **COMMENT DÉMARRER ?**

### **1. Accès à l'application**
- Ouvrez votre navigateur web
- Allez à l'adresse : `http://localhost:3000`
- Connectez-vous avec votre identifiant

### **2. Page d'accueil**
Vous verrez un **menu** sur la gauche avec plusieurs options :
- 🏠 **Dashboard** : Vue d'ensemble
- 🖥️ **Matériels** : Gestion du matériel
- 👥 **Agents** : Gestion des employés
- 📋 **Projets** : Gestion des projets
- 🔄 **Affectations** : Attribution du matériel
- 📚 **Historique** : Toutes les actions passées
- 🏷️ **Marques** : Gestion des fabricants
- 📂 **Catégories** : Types de matériel

---

## 📊 **TABLEAU DE BORD (Dashboard)**

### **C'est quoi ?**
C'est votre **cockpit de pilotage** ! Comme le tableau de bord d'une voiture.

### **Ce que vous voyez :**
- 📈 **Statistiques** : Nombre total de matériels, agents, projets
- 🔄 **Dernières affectations** : Les derniers matériels distribués
- 📊 **Graphiques** : Répartition par type, par statut
- ⚠️ **Alertes** : Matériels en retard, problèmes

### **À quoi ça sert ?**
Pour avoir une **vue d'ensemble immédiate** de la situation.

---

## 🖥️ **GESTION DES MATÉRIELS**

### **C'est quoi ?**
C'est votre **inventaire complet** de tout le matériel de l'entreprise.

### **Comment ça marche ?**

#### **📋 Liste des matériels**
Vous voyez un tableau avec :
- **Référence** : Numéro unique (ex: DELL-001)
- **Libellé** : Nom du matériel (ex: Laptop Dell XPS 15)
- **Catégorie** : Type (Ordinateur, Téléphone, etc.)
- **Marque** : Fabricant (Dell, Apple, HP, etc.)
- **Numéro de série** : Identifiant unique du fabricant
- **Statut** : Disponible, En service, En réparation, Hors service
- **Agent actuel** : Qui l'utilise actuellement
- **Projet actuel** : Pour quel projet il est utilisé

#### **➕ Ajouter un matériel**
1. Cliquez sur **"Ajouter"**
2. Remplissez les informations :
   - **Référence** : Choisissez un code simple (ex: DELL-001)
   - **Libellé** : Description claire (ex: Laptop Dell XPS 15)
   - **Catégorie** : Choisissez dans la liste
   - **Marque** : Sélectionnez le fabricant
   - **Numéro de série** : Mettez le vrai numéro (important pour la garantie)
   - **Date d'achat** : Quand vous l'avez acheté
   - **Prix** : Coût d'achat
   - **Statut** : Commencez par "Disponible"

#### **✏️ Modifier un matériel**
1. Cliquez sur le bouton **modifier** (icône crayon)
2. Changez les informations nécessaires
3. Cliquez sur **"Enregistrer"**

#### **🗑️ Supprimer un matériel**
1. Cliquez sur le bouton **supprimer** (icône corbeille)
2. Confirmez la suppression
⚠️ **Attention** : Vous ne pouvez pas supprimer un matériel qui est actuellement utilisé !

---

## 👥 **GESTION DES AGENTS**

### **C'est quoi ?**
C'est votre **annuaire des employés** qui peuvent utiliser du matériel.

### **Comment ça marche ?**

#### **📋 Liste des agents**
Vous voyez :
- **Nom** : Nom de famille
- **Prénom** : Prénom
- **Matricule** : Numéro d'employé unique
- **Email** : Adresse email
- **Téléphone** : Numéro de téléphone
- **Service** : Département (IT, Comptabilité, Ventes, etc.)
- **Statut** : Actif ou Inactif

#### **➕ Ajouter un agent**
1. Cliquez sur **"Ajouter"**
2. Remplissez :
   - **Nom/Prénom** : Identité complète
   - **Matricule** : Code unique (ex: EMP001)
   - **Email** : Pour les notifications
   - **Téléphone** : Pour contacter
   - **Service** : Département
   - **Poste** : Fonction dans l'entreprise

#### **🔄 Affecter du matériel à un agent**
C'est dans la section **"Affectations"** (voir plus bas).

---

## 📋 **GESTION DES PROJETS**

### **C'est quoi ?**
Les **projets** pour lesquels le matériel est utilisé.

### **Exemples de projets :**
- 🏗️ **Construction nouveau site web**
- 📊 **Migration base de données**
- 🏪 **Ouverture nouvelle boutique**
- 🔧 **Maintenance annuelle serveurs**

### **Comment ça marche ?**

#### **📋 Liste des projets**
- **Nom** : Titre du projet
- **Description** : Détails du projet
- **Date début/fin** : Durée du projet
- **Statut** : En cours, Terminé, En attente
- **Budget** : Budget alloué

#### **➕ Ajouter un projet**
1. Cliquez sur **"Ajouter"**
2. Remplissez les informations du projet
3. Le projet sera disponible pour les affectations

---

## 🔄 **GESTION DES AFFECTATIONS**

### **C'est le CŒUR de l'application !** ❤️

### **C'est quoi ?**
C'est l'action de **donner du matériel à quelqu'un** pour un projet.

### **Exemple concret :**
> Jean Dupont a besoin d'un laptop pour le projet "Migration base de données"

### **Comment ça marche ?**

#### **📋 Liste des affectations**
Vous voyez :
- **Date** : Quand le matériel a été donné
- **Agent** : Qui a le matériel
- **Matériel** : Quoi a été donné
- **Projet** : Pour quoi
- **Statut** : En cours, Retourné, En retard
- **Date de retour prévue** : Quand il devrait revenir

#### **➕ Nouvelle affectation**
1. Cliquez sur **"Nouvelle affectation"**
2. **Étape 1** : Choisissez le **matériel**
   - Sélectionnez dans la liste des matériels disponibles
   - Vérifiez que le statut est "Disponible"
3. **Étape 2** : Choisissez l'**agent**
   - Sélectionnez l'employé qui va utiliser le matériel
4. **Étape 3** : Choisissez le **projet**
   - Sélectionnez le projet concerné
5. **Étape 4** : Dates
   - **Date d'affectation** : Quand vous donnez le matériel
   - **Date de retour prévue** : Quand il devrait revenir
6. **Étape 5** : Commentaire (optionnel)
   - Ex: "Urgent pour présentation client"
7. **Étape 6** : PV de réception (important !)
   - Uploadez le document signé par l'agent
   - C'est la **preuve** qu'il a bien reçu le matériel

#### **🔄 Retour de matériel**
1. Trouvez l'affectation dans la liste
2. Cliquez sur **"Retour"**
3. Confirmez la date de retour
4. Le matériel redevient **"Disponible"**

---

## 📚 **HISTORIQUE**

### **C'est quoi ?**
C'est la **mémoire complète** de tout ce qui s'est passé.

### **Pourquoi c'est important ?**
- 🕵️ **Traçabilité** : Savoir qui a eu quoi et quand
- 🔍 **Audit** : Pour les contrôles internes
- 📊 **Statistiques** : Pour analyser l'utilisation
- 🔧 **Dépannage** : Pour retrouver un matériel perdu

### **Comment lire l'historique ?**

#### **Colonnes expliquées :**
- **Date & Heure** : Quand l'action a eu lieu
- **Type** : Type d'action (Affectation, Retour, Modification)
- **Matériel** : Le matériel concerné
- **Ancien Agent** : Qui l'avait AVANT (vide si personne)
- **Nouvel Agent** : Qui l'a MAINTENANT (vide si retourné)
- **Ancien Projet** : Projet précédent
- **Nouveau Projet** : Projet actuel
- **Détails** : Commentaire sur l'action

#### **Exemple de lecture :**
```
25/02/2026 10:30 | Affectation | Laptop Dell XPS 15 | — | Jean Dupont | — | Migration BD | Nouveau laptop pour Jean
```
**Traduction** : Le 25 février à 10h30, Jean Dupont a reçu le Laptop Dell XPS 15 pour le projet Migration BD. Personne ne l'avait avant.

#### **Filtres disponibles :**
- **Type** : Filtrer par type d'action
- **Recherche** : Chercher un agent, un matériel, un projet
- **Dates** : Voir une période spécifique

---

## 🏷️ **GESTION DES MARQUES**

### **C'est quoi ?**
La liste des **fabricants** de matériel.

### **Exemples :**
- 💻 **Dell, HP, Lenovo, Apple** (Ordinateurs)
- 📱 **Samsung, Apple, Nokia** (Téléphones)
- 🖨️ **Canon, Epson, HP** (Imprimantes)

### **Comment ça marche ?**
1. **Ajouter une marque** : Cliquez sur "Ajouter"
2. **Nom** : Nom du fabricant
3. **Description** : Détails sur la marque
4. **Site web** : Site du fabricant
5. **Pays** : Pays d'origine

---

## 📂 **GESTION DES CATÉGORIES**

### **C'est quoi ?**
Les **types de matériel** que vous gérez.

### **Exemples :**
- 💻 **Ordinateurs portables**
- 📱 **Téléphones mobiles**
- 🖨️ **Imprimantes**
- ⌨️ **Claviers**
- 🖱️ **Souris**
- 📊 **Écrans**

### **Comment ça marche ?**
1. **Ajouter une catégorie** : Cliquez sur "Ajouter"
2. **Nom** : Type de matériel
3. **Description** : Ce que cette catégorie contient

---

## 🔄 **CYCLE DE VIE COMPLET D'UN MATÉRIEL**

### **Étape 1 : Arrivée du matériel**
```
1. Vous achetez un nouveau laptop
2. Vous l'ajoutez dans "Matériels"
3. Statut : "Disponible"
```

### **Étape 2 : Première affectation**
```
1. Jean en a besoin pour un projet
2. Vous créez une "Affectation"
3. Jean signe le PV de réception
4. Statut : "En service"
```

### **Étape 3 : Utilisation**
```
1. Jean utilise le laptop
2. L'historique enregistre l'affectation
3. Vous pouvez suivre où est le matériel
```

### **Étape 4 : Retour**
```
1. Le projet se termine
2. Jean retourne le laptop
3. Vous marquez l'affectation comme "Retournée"
4. Statut : "Disponible"
```

### **Étape 5 : Nouvelle affectation**
```
1. Marie en a besoin
2. Nouvelle affectation
3. Le cycle continue...
```

---

## 🚨 **SITUATIONS URGENTES**

### **🔍 Matériel perdu ?**
1. Allez dans **"Historique"**
2. Cherchez le matériel
3. Vous verrez **qui l'a eu en dernier**
4. Contactez cette personne

### **⚠️ Retard de retour ?**
1. Allez dans **"Affectations"**
2. Regardez la colonne **"Date de retour prévue"**
3. Les dates en rouge sont en retard
4. Contactez l'agent concerné

### **🔧 Panne de matériel ?**
1. Allez dans **"Matériels"**
2. Changez le statut en **"En réparation"**
3. Notez le problème dans les commentaires
4. Le matériel ne pourra plus être affecté

---

## 📊 **STATISTIQUES ET RAPPORTS**

### **Tableau de bord**
- **Nombre total de matériels** : Votre inventaire
- **Matériels disponibles** : Prêts à être utilisés
- **Matériels en service** : Actuellement utilisés
- **Matériels en réparation** : Indisponibles
- **Affectations du mois** : Activité récente

### **Export CSV**
Dans l'historique, vous pouvez exporter les données en CSV pour Excel.

---

## 🎯 **BONNES PRATIQUES**

### **✅ Toujours faire :**
- **Signer un PV** à chaque affectation
- **Remplir les dates** correctement
- **Mettre à jour le statut** quand nécessaire
- **Vérifier l'historique** en cas de problème
- **Faire l'inventaire** régulièrement

### **❌ Ne jamais faire :**
- **Supprimer** un matériel utilisé
- **Oublier** le PV de réception
- **Laisser** un matériel avec un statut incorrect
- **Prêter** sans enregistrer dans l'application

---

## 🆘 **EN CAS DE PROBLÈME**

### **Problème courant : "Je ne trouve pas le matériel"**
1. **Vérifiez l'historique** : Qui l'a eu en dernier ?
2. **Vérifiez les affectations** : Est-il actuellement affecté ?
3. **Contactez la dernière personne** identifiée

### **Problème courant : "Je ne peux pas supprimer un projet"**
C'est normal ! Si un projet est utilisé dans des affectations, vous ne pouvez pas le supprimer pour préserver l'historique.

### **Problème courant : "Le filtre ne marche pas"**
1. Vérifiez que vous avez bien sélectionné une valeur
2. Essayez de rafraîchir la page (F5)
3. Vérifiez que les données existent bien

---

## 🎓 **RÉSUMÉ POUR DÉBUTANT**

### **Les 5 choses à savoir :**

1. **📋 Matériels = Votre inventaire**
   - Ajoutez tout ce que vous possédez
   - Gardez le statut à jour

2. **👥 Agents = Vos employés**
   - Chaque personne qui peut utiliser du matériel

3. **🔄 Affectations = Donner du matériel**
   - C'est l'action principale
   - Toujours avec un PV signé

4. **📚 Historique = Votre mémoire**
   - Tout ce qui s'est passé
   - Indispensable pour retrouver les choses

5. **📊 Dashboard = Votre vue d'ensemble**
   - Pour savoir rapidement où vous en êtes

---

## 🚀 **CONSEILS DE PRO**

### **Pour une gestion parfaite :**
- **Faites un inventaire** chaque mois
- **Formez les employés** à signer les PV
- **Vérifiez les retards** chaque semaine
- **Archivez les anciens projets** après 6 mois
- **Sauvegardez** régulièrement votre base de données

### **Astuces :**
- **Utilisez des codes simples** (DELL-001, HP-002)
- **Prenez des photos** du matériel pour l'inventaire
- **Notez les numéros de série** (important pour la garantie)
- **Créez des catégories claires** pour mieux s'organiser

---

## 🎉 **FÉLICITATIONS !**

Vous avez maintenant une **vision complète** de l'application !

**N'oubliez pas** : Cette application est un outil pour vous aider à **gérer efficacement** votre matériel. Plus vous l'utilisez correctement, plus elle devient puissante.

**Bon gestion !** 🚀

---

## 📞 **BESOIN D'AIDE ?**

Si vous avez des questions :
1. **Relisez ce guide**
2. **Explorez l'application** tranquillement
3. **Testez avec des données fictives** d'abord
4. **Demandez de l'aide** à votre administrateur

**La pratique rend parfait !** 💪
