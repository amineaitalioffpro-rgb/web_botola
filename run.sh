#!/bin/bash

echo "========================================"
echo "  BOTOLA PRO - Lancement de l'application"
echo "========================================"
echo ""

# Vérifier si Python est installé
if ! command -v python3 &> /dev/null; then
    echo "[ERREUR] Python 3 n'est pas installé"
    echo "Veuillez installer Python 3.8+ depuis https://python.org"
    exit 1
fi

# Vérifier si l'environnement virtuel existe
if [ ! -d "venv" ]; then
    echo "[INFO] Création de l'environnement virtuel..."
    python3 -m venv venv
    if [ $? -ne 0 ]; then
        echo "[ERREUR] Impossible de créer l'environnement virtuel"
        exit 1
    fi
fi

# Activer l'environnement virtuel
echo "[INFO] Activation de l'environnement virtuel..."
source venv/bin/activate

# Installer les dépendances si nécessaire
if [ ! -d "venv/lib/python*/site-packages/flask" ]; then
    echo "[INFO] Installation des dépendances..."
    pip install -r requirements.txt
    if [ $? -ne 0 ]; then
        echo "[ERREUR] Impossible d'installer les dépendances"
        exit 1
    fi
fi

# Vérifier la présence de main.py
if [ ! -f "main.py" ]; then
    echo ""
    echo "[ATTENTION] Le fichier main.py est manquant !"
    echo "Ce fichier doit contenir toutes les classes et fonctions métier."
    echo "Veuillez le placer dans le même dossier que app.py"
    echo ""
    exit 1
fi

# Lancer l'application
echo ""
echo "========================================"
echo "  Lancement de l'application..."
echo "========================================"
echo ""
echo "Accès: http://localhost:5000"
echo ""
echo "Appuyez sur Ctrl+C pour arrêter"
echo ""

python3 app.py
