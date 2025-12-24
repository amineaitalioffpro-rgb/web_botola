# models.py
# Import de tous les modèles et fonctions depuis main.py
try:
    from main import (
        # Classes principales
        Equipe, Gardien, Defenseur, Milieu, Attaquant,
        Arbitre, Entraineur, President, Match, Championnat,
        
        # Fonctions pour les équipes
        load_equipes, save_equipe, get_equipe_by_id, get_equipe_by_name,
        
        # Fonctions pour les joueurs
        save_joueur, delete_joueur,
        
        # Fonctions pour les arbitres
        load_arbitres, save_arbitre,
        
        # Fonctions pour le staff
        save_entraineur, save_president,
        
        # Fonctions pour les matchs
        save_match, build_championnat_from_db
    )
    print("✅ Modèles importés avec succès depuis main.py")
except ImportError as e:
    print(f"⚠️ Erreur lors de l'import des modèles: {e}")
    print("ℹ️ Assurez-vous que le fichier main.py est présent dans le même dossier")
    raise
