@echo off
echo ========================================
echo   BOTOLA PRO - Lancement de l'application
echo ========================================
echo.

REM Vérifier si Python est installé
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERREUR] Python n'est pas installé ou pas dans le PATH
    echo Veuillez installer Python 3.8+ depuis https://python.org
    pause
    exit /b 1
)

REM Vérifier si l'environnement virtuel existe
if not exist "venv\" (
    echo [INFO] Creation de l'environnement virtuel...
    python -m venv venv
    if %errorlevel% neq 0 (
        echo [ERREUR] Impossible de creer l'environnement virtuel
        pause
        exit /b 1
    )
)

REM Activer l'environnement virtuel
echo [INFO] Activation de l'environnement virtuel...
call venv\Scripts\activate.bat

REM Installer les dépendances si nécessaire
if not exist "venv\Lib\site-packages\flask\" (
    echo [INFO] Installation des dependances...
    pip install -r requirements.txt
    if %errorlevel% neq 0 (
        echo [ERREUR] Impossible d'installer les dependances
        pause
        exit /b 1
    )
)

REM Vérifier la présence de main.py
if not exist "main.py" (
    echo.
    echo [ATTENTION] Le fichier main.py est manquant !
    echo Ce fichier doit contenir toutes les classes et fonctions metier.
    echo Veuillez le placer dans le meme dossier que app.py
    echo.
    pause
    exit /b 1
)

REM Lancer l'application
echo.
echo ========================================
echo   Lancement de l'application...
echo ========================================
echo.
echo Acces: http://localhost:5000
echo.
echo Appuyez sur Ctrl+C pour arreter
echo.

python app.py

pause
