<p align="center">
  <img src="docs/banniere.svg" alt="Botola Pro : tableau tactique animé où le ballon circule jusqu'au but" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.0-8B2CFF" alt="Version 1.0.0">
  <img src="https://img.shields.io/badge/python-3.8+-A855F7?logo=python&logoColor=white" alt="Python 3.8 ou supérieur">
  <img src="https://img.shields.io/badge/flask-3.0-B565FF?logo=flask&logoColor=white" alt="Flask 3.0">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-22C55E" alt="Licence MIT"></a>
  <a href="https://github.com/amine-LabsCraft/web_botola/commits/main"><img src="https://img.shields.io/github/last-commit/amine-LabsCraft/web_botola?label=dernier%20commit&color=E879F9" alt="Date du dernier commit"></a>
  <a href="https://github.com/amine-LabsCraft/web_botola/stargazers"><img src="https://img.shields.io/github/stars/amine-LabsCraft/web_botola?label=%C3%A9toiles&color=22D3EE" alt="Nombre d'étoiles"></a>
</p>

<p align="center">
  <b>Application web de gestion de la Botola Pro Inwi, le championnat marocain de football.</b><br>
  Équipes, joueurs, matchs, classement et staff, dans une seule interface.
</p>

<p align="center">
  <a href="#-coup-denvoi">Installer</a> ·
  <a href="#-la-composition">Fonctionnalités</a> ·
  <a href="#-le-déroulé-dun-match">Déroulé d'un match</a> ·
  <a href="#-api-rest">API</a> ·
  <a href="#-feuille-de-route">Feuille de route</a> ·
  <a href="#-coup-de-sifflet-final">Auteur et licence</a>
</p>

---

## 🚀 Coup d'envoi

Il vous faut Python 3.8 ou supérieur et `pip`.

**1. Récupérer le projet**

```bash
git clone https://github.com/amine-LabsCraft/web_botola.git
cd web_botola
```

**2. Créer et activer l'environnement virtuel**

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Linux / macOS
python3 -m venv venv
source venv/bin/activate
```

**3. Installer les dépendances et lancer**

```bash
pip install -r requirements.txt
python app.py
```

Ouvrez ensuite **http://localhost:5000**.

> [!TIP]
> Le dépôt contient une base SQLite, `botola_pro.db`, avec 16 équipes déjà inscrites : vous pouvez jouer tout de suite. Si vous la supprimez, l'application en recrée une au lancement, avec des données d'exemple et un Raja – Wydad déjà programmé.

## ✨ La composition

| Poste | Ce que vous pouvez faire |
|:--|:--|
| 🏟️ **Équipes** | Créer, modifier et supprimer des équipes, suivre leurs statistiques et les remettre à zéro |
| 👤 **Joueurs** | Gérer les fiches, les statistiques par poste (gardien, défenseur, milieu, attaquant), les transferts et l'historique des clubs |
| 🎮 **Matchs** | Programmer une rencontre (lieu, date, arbitre), la démarrer, saisir le score ou la simuler |
| 🏆 **Classement** | Consulter le tableau général, le podium et les statistiques du championnat |
| 👔 **Staff** | Gérer les arbitres et leurs statistiques, les entraîneurs et les présidents (budget, objectifs) |

## 🎮 Le déroulé d'un match

```mermaid
stateDiagram-v2
    state "Programmé" as P
    state "En cours" as E
    state "Terminé" as T
    [*] --> P : Programmer le match
    P --> E : Démarrer
    E --> T : Saisir le score ou simuler
    P --> T : Saisir le score ou simuler
    T --> [*] : Classement mis à jour
```

Une victoire rapporte 3 points, un nul 1 point. En cas d'égalité, la différence de buts départage les équipes, puis le nombre de buts marqués.

<details>
<summary><b>Votre première journée de championnat, pas à pas</b></summary>

<br>

1. **Équipes** : remplissez le nom et la ville, puis cliquez sur « Créer l'équipe ».
2. **Joueurs** : sélectionnez une équipe, puis « Ajouter un joueur ».
3. **Matchs** : choisissez les deux équipes, le lieu, la date et l'arbitre, puis « Programmer le match ».
4. **Le jour J** : cliquez sur « Démarrer », puis « Terminer » pour saisir le score. Ou laissez faire le hasard avec « Simuler ».
5. **Classement** : il tient compte du résultat dès la fin du match.

</details>

## 🧰 Dans le vestiaire

| Ligne | Technologies |
|:--|:--|
| **Backend** | Python, Flask 3.0, SQLite |
| **Frontend** | HTML5, CSS3, JavaScript sans framework |
| **Communication** | API REST en JSON |
| **Design** | Thème mauve inspiré d'Arcane, effets néon, interface responsive |

<details>
<summary><b>Structure du projet</b></summary>

<br>

```
web_botola/
├── app.py                 # Application Flask : pages et API
├── main.py                # Classes et logique métier
├── models.py              # Import des modèles depuis main.py
├── database.py            # Connexion et initialisation SQLite
├── requirements.txt       # Dépendances Python
├── docs/                  # Images du README
├── static/
│   ├── css/style.css      # Thème mauve
│   ├── js/main.js         # Interactions et appels à l'API
│   └── images/
└── templates/
    ├── base.html          # Gabarit commun
    ├── index.html         # Accueil
    ├── equipes.html
    ├── joueurs.html
    ├── matchs.html
    ├── classement.html
    └── staff.html
```

</details>

## 🔌 API REST

25 points d'accès, regroupés par ressource. Cliquez pour déplier.

<details>
<summary><b>Équipes</b> (6)</summary>

| Méthode | Route | Action |
|:--|:--|:--|
| `GET` | `/api/equipes` | Liste toutes les équipes |
| `GET` | `/api/equipes/<id>` | Détails d'une équipe |
| `POST` | `/api/equipes` | Crée une équipe |
| `PUT` | `/api/equipes/<id>` | Modifie une équipe |
| `DELETE` | `/api/equipes/<id>` | Supprime une équipe |
| `POST` | `/api/equipes/<id>/reset` | Remet ses statistiques à zéro |

</details>

<details>
<summary><b>Joueurs</b> (7)</summary>

| Méthode | Route | Action |
|:--|:--|:--|
| `GET` | `/api/joueurs/equipe/<id>` | Joueurs d'une équipe |
| `GET` | `/api/joueurs/<id>` | Détails d'un joueur |
| `POST` | `/api/joueurs` | Crée un joueur |
| `PUT` | `/api/joueurs/<id>` | Modifie un joueur |
| `PUT` | `/api/joueurs/<id>/stats` | Met à jour ses statistiques |
| `POST` | `/api/joueurs/<id>/transfer` | Transfère un joueur |
| `DELETE` | `/api/joueurs/<id>` | Supprime un joueur |

</details>

<details>
<summary><b>Matchs</b> (6)</summary>

| Méthode | Route | Action |
|:--|:--|:--|
| `GET` | `/api/matchs` | Liste tous les matchs |
| `POST` | `/api/matchs` | Programme un match |
| `POST` | `/api/matchs/<id>/start` | Démarre un match |
| `POST` | `/api/matchs/<id>/finish` | Termine un match avec son score |
| `POST` | `/api/matchs/<id>/simulate` | Simule un match |
| `DELETE` | `/api/matchs/<id>` | Supprime un match |

</details>

<details>
<summary><b>Arbitres et staff</b> (6)</summary>

| Méthode | Route | Action |
|:--|:--|:--|
| `GET` | `/api/arbitres` | Liste tous les arbitres |
| `POST` | `/api/arbitres` | Crée un arbitre |
| `POST` | `/api/arbitres/<id>/increment` | Incrémente une statistique |
| `POST` | `/api/staff/entraineur` | Crée un entraîneur |
| `POST` | `/api/staff/president` | Crée un président |
| `GET` | `/api/staff/equipe/<id>` | Staff d'une équipe |

</details>

## 🐛 Arrêts de jeu

<details>
<summary><b>Le port 5000 est déjà utilisé</b></summary>

<br>

Changez le port à la dernière ligne de `app.py` :

```python
app.run(debug=True, host='0.0.0.0', port=8000)
```

</details>

<details>
<summary><b>La base de données est corrompue</b></summary>

<br>

Supprimez `botola_pro.db`, puis relancez `python app.py`. Une base neuve est créée avec les données d'exemple ; vos données actuelles sont perdues.

</details>

<details>
<summary><b>Erreur « Module main not found »</b></summary>

<br>

Vérifiez que `main.py` se trouve dans le même dossier que `app.py`, et lancez la commande depuis ce dossier.

</details>

> [!WARNING]
> L'application démarre en mode debug et écoute sur toutes les interfaces réseau. C'est pratique en développement, mais à désactiver avant toute mise en ligne.

## 🎯 Feuille de route

**Première mi-temps : version 1.0**

- [x] Gestion des équipes, des joueurs et des matchs
- [x] Classement mis à jour après chaque match
- [x] Gestion du staff : arbitres, entraîneurs, présidents
- [x] API REST
- [x] Thème mauve

**Seconde mi-temps : à venir**

- [ ] 📅 Calendrier visuel des matchs
- [ ] 📊 Graphiques et statistiques avancées
- [ ] 🏅 Meilleurs buteurs et passeurs
- [ ] 📱 Application mobile native
- [ ] 🔐 Système d'authentification
- [ ] 📧 Notifications par email
- [ ] 📄 Export PDF des rapports
- [ ] 📸 Photos des équipes et des joueurs

## 🤝 Entrer en jeu

Un bug, une idée, une question ? [Ouvrez une issue](https://github.com/amine-LabsCraft/web_botola/issues). Les pull requests sont aussi les bienvenues.

---

## 🏁 Coup de sifflet final

<table>
  <tr>
    <td width="440">
      <a href="https://amine-aitali-5752.netlify.app/"><img src="docs/auteur.svg" alt="Carte de l'auteur : Amine Ait Ali, Data & AI Engineer, numéro 37" width="420"></a>
    </td>
    <td>
      <b>Le numéro 10 du projet</b><br>
      Conçu et développé avec ❤️ par <b>Amine Ait Ali</b>.<br><br>
      <a href="https://github.com/amine-LabsCraft"><img src="https://img.shields.io/badge/GitHub-amine--LabsCraft-1A0B2E?style=for-the-badge&logo=github&logoColor=white" alt="GitHub : amine-LabsCraft"></a><br>
      <a href="https://amine-aitali-5752.netlify.app/"><img src="https://img.shields.io/badge/Portfolio-Voir_le_site-8B2CFF?style=for-the-badge&logo=netlify&logoColor=white" alt="Portfolio : voir le site"></a><br>
      <a href="LICENSE"><img src="https://img.shields.io/badge/Licence-MIT-22C55E?style=for-the-badge" alt="Licence MIT"></a>
    </td>
  </tr>
</table>

**Les règles du jeu : [licence MIT](LICENSE)**

| 🟩 Carton vert | 🟨 À respecter | 🟥 Hors-jeu |
|:--|:--|:--|
| Utiliser, modifier, partager et même vendre le code | Garder la mention de copyright et le texte de la licence | Compter sur une garantie : le code est fourni tel quel |

<p align="center">
  Le projet vous plaît ? <a href="https://github.com/amine-LabsCraft/web_botola">Laissez une ⭐</a>, ça compte comme un but à l'extérieur.
</p>

<p align="center">
  <sub>⚽ <b>Botola Pro Web</b> · Version 1.0 · Édition Mauve · © 2024 Amine Ait Ali</sub>
</p>
