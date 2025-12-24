# database.py
# Gestion de la base de données SQLite pour Botola Pro
import sqlite3
import os

DB_PATH = 'botola_pro.db'

def get_db():
    """Retourne une connexion à la base de données"""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initialise la base de données avec les tables et données de départ"""
    try:
        from main import init_db as main_init_db, seed_if_empty
        main_init_db()
        seed_if_empty()
        print("✅ Base de données initialisée avec succès")
    except Exception as e:
        print(f"⚠️ Erreur lors de l'initialisation de la base de données: {e}")
        print("ℹ️ Assurez-vous que le fichier main.py est présent dans le même dossier")
