# app.py
# Application Flask principale - Botola Pro Web
from flask import Flask, render_template, request, jsonify, redirect, url_for
from database import init_db, get_db
from models import *
import json
from datetime import datetime

app = Flask(__name__)
app.secret_key = 'botola_pro_secret_key_2024_inwi'

# Initialiser la base de données au démarrage
init_db()

# ==================== ROUTES PRINCIPALES ====================

@app.route('/')
def index():
    """Page d'accueil"""
    stats = {
        'nb_equipes': len(load_equipes()),
        'nb_arbitres': len(load_arbitres()),
        'nb_matchs': 0
    }
    try:
        champ = build_championnat_from_db()
        stats['nb_matchs'] = len(champ.matchs)
    except:
        pass
    
    return render_template('index.html', stats=stats)

@app.route('/equipes')
def equipes():
    """Page de gestion des équipes"""
    equipes_list = load_equipes()
    return render_template('equipes.html', equipes=equipes_list)

@app.route('/joueurs')
def joueurs():
    """Page de gestion des joueurs"""
    equipes_list = load_equipes()
    return render_template('joueurs.html', equipes=equipes_list)

@app.route('/matchs')
def matchs():
    """Page de gestion des matchs"""
    equipes_list = load_equipes()
    arbitres_list = load_arbitres()
    try:
        champ = build_championnat_from_db()
        matchs_list = champ.matchs
    except:
        matchs_list = []
    
    return render_template('matchs.html', 
                         equipes=equipes_list, 
                         arbitres=arbitres_list,
                         matchs=matchs_list)

@app.route('/classement')
def classement():
    """Page du classement"""
    equipes_list = load_equipes()
    equipes_list = sorted(
        equipes_list,
        key=lambda e: (-e.points, -(e.buts_marques - e.buts_encaisses), e.nom.lower())
    )
    return render_template('classement.html', equipes=equipes_list)

@app.route('/staff')
def staff():
    """Page de gestion du staff"""
    equipes_list = load_equipes()
    arbitres_list = load_arbitres()
    return render_template('staff.html', 
                         equipes=equipes_list,
                         arbitres=arbitres_list)

# ==================== API ÉQUIPES ====================

@app.route('/api/equipes', methods=['GET'])
def api_get_equipes():
    """Récupère toutes les équipes"""
    equipes_list = load_equipes()
    return jsonify([{
        'id': e.id,
        'nom': e.nom,
        'ville': e.ville,
        'matchs_joues': e.matchs_joues,
        'victoires': e.victoires,
        'nuls': e.nuls,
        'defaites': e.defaites,
        'buts_marques': e.buts_marques,
        'buts_encaisses': e.buts_encaisses,
        'points': e.points
    } for e in equipes_list])

@app.route('/api/equipes/<int:equipe_id>', methods=['GET'])
def api_get_equipe(equipe_id):
    """Récupère une équipe spécifique"""
    equipe = get_equipe_by_id(equipe_id)
    if equipe:
        return jsonify({
            'id': equipe.id,
            'nom': equipe.nom,
            'ville': equipe.ville,
            'matchs_joues': equipe.matchs_joues,
            'victoires': equipe.victoires,
            'nuls': equipe.nuls,
            'defaites': equipe.defaites,
            'buts_marques': equipe.buts_marques,
            'buts_encaisses': equipe.buts_encaisses,
            'points': equipe.points
        })
    return jsonify({'error': 'Équipe non trouvée'}), 404

@app.route('/api/equipes', methods=['POST'])
def api_create_equipe():
    """Crée une nouvelle équipe"""
    data = request.json
    nom = data.get('nom')
    ville = data.get('ville')
    
    if not nom or not ville:
        return jsonify({'error': 'Nom et ville sont obligatoires'}), 400
    
    equipe = Equipe(nom, ville)
    save_equipe(equipe)
    
    return jsonify({
        'id': equipe.id,
        'nom': equipe.nom,
        'ville': equipe.ville,
        'message': 'Équipe créée avec succès'
    }), 201

@app.route('/api/equipes/<int:equipe_id>', methods=['PUT'])
def api_update_equipe(equipe_id):
    """Met à jour une équipe"""
    equipe = get_equipe_by_id(equipe_id)
    if not equipe:
        return jsonify({'error': 'Équipe non trouvée'}), 404
    
    data = request.json
    equipe.nom = data.get('nom', equipe.nom)
    equipe.ville = data.get('ville', equipe.ville)
    
    save_equipe(equipe)
    
    return jsonify({
        'id': equipe.id,
        'nom': equipe.nom,
        'ville': equipe.ville,
        'message': 'Équipe mise à jour avec succès'
    })

@app.route('/api/equipes/<int:equipe_id>', methods=['DELETE'])
def api_delete_equipe(equipe_id):
    """Supprime une équipe"""
    con = get_db()
    cur = con.cursor()
    cur.execute("DELETE FROM equipe WHERE id=?", (equipe_id,))
    con.commit()
    con.close()
    
    return jsonify({'message': 'Équipe supprimée avec succès'})

@app.route('/api/equipes/<int:equipe_id>/reset', methods=['POST'])
def api_reset_equipe_stats(equipe_id):
    """Remet à zéro les statistiques d'une équipe"""
    equipe = get_equipe_by_id(equipe_id)
    if not equipe:
        return jsonify({'error': 'Équipe non trouvée'}), 404
    
    equipe.matchs_joues = 0
    equipe.victoires = 0
    equipe.nuls = 0
    equipe.defaites = 0
    equipe.buts_marques = 0
    equipe.buts_encaisses = 0
    equipe.points = 0
    
    save_equipe(equipe)
    
    return jsonify({'message': 'Statistiques remises à zéro'})

# ==================== API JOUEURS ====================

@app.route('/api/joueurs/equipe/<int:equipe_id>', methods=['GET'])
def api_get_joueurs_by_equipe(equipe_id):
    """Récupère tous les joueurs d'une équipe"""
    con = get_db()
    cur = con.cursor()
    cur.execute("""
        SELECT id, nom, prenom, poste, numero, pied_fort, nationalite,
               matchs_joues, minutes_jouees, cartons_jaunes, cartons_rouges,
               nb_buts, passes_decisives
        FROM joueur 
        WHERE equipe_id=?
        ORDER BY numero
    """, (equipe_id,))
    
    rows = cur.fetchall()
    con.close()
    
    joueurs = []
    for r in rows:
        joueurs.append({
            'id': r[0],
            'nom': r[1],
            'prenom': r[2],
            'poste': r[3],
            'numero': r[4],
            'pied_fort': r[5],
            'nationalite': r[6],
            'matchs_joues': r[7] or 0,
            'minutes_jouees': r[8] or 0,
            'cartons_jaunes': r[9] or 0,
            'cartons_rouges': r[10] or 0,
            'buts': r[11] or 0,
            'passes_decisives': r[12] or 0
        })
    
    return jsonify(joueurs)

@app.route('/api/joueurs/<int:joueur_id>', methods=['GET'])
def api_get_joueur(joueur_id):
    """Récupère les détails d'un joueur"""
    con = get_db()
    cur = con.cursor()
    cur.execute("""
        SELECT id, nom, prenom, date_naissance, nationalite, genre, taille, poids,
               poste, numero, pied_fort, equipe_id,
               matchs_joues, minutes_jouees, cartons_jaunes, cartons_rouges,
               nb_arrets, buts_encaisses, clean_sheets, sorties_aeriennes, penalties_arretes,
               nb_tacles, interceptions, degagements, duels_gagnes, ballons_recuperes,
               passes_reussies, passes_decisives, dribbles_reussis, tirs_cadres,
               nb_buts, centres_reussis, occasions_creees
        FROM joueur WHERE id=?
    """, (joueur_id,))
    
    r = cur.fetchone()
    con.close()
    
    if not r:
        return jsonify({'error': 'Joueur non trouvé'}), 404
    
    return jsonify({
    'id': r[0],
    'nom': r[1],
    'prenom': r[2],
    'date_naissance': r[3],
    'nationalite': r[4],
    'genre': r[5],
    'taille': r[6],
    'poids': r[7],
    'poste': r[8],
    'numero': r[9],
    'pied_fort': r[10],
    'equipe_id': r[11],
    'stats': {
        'matchs_joues': r[12] or 0,
        'minutes_jouees': r[13] or 0,
        'cartons_jaunes': r[14] or 0,
        'cartons_rouges': r[15] or 0,
        'nb_arrets': r[16] or 0,
        'buts_encaisses': r[17] or 0,
        'clean_sheets': r[18] or 0,
        'sorties_aeriennes': r[19] or 0,
        'penalties_arretes': r[20] or 0,
        'nb_tacles': r[21] or 0,
        'interceptions': r[22] or 0,
        'degagements': r[23] or 0,
        'duels_gagnes': r[24] or 0,
        'ballons_recuperes': r[25] or 0,
        'passes_reussies': r[26] or 0,
        'passes_decisives': r[27] or 0,
        'dribbles_reussis': r[28] or 0,
        'tirs_cadres': r[29] or 0,

        # 🔥 IMPORTANT : double mapping
        'nb_buts': r[30] or 0,
        'buts': r[30] or 0,

        'centres_reussis': r[31] or 0,
        'occasions_creees': r[32] or 0
    }
})
    
    
    
@app.route('/api/joueurs', methods=['POST'])
def api_create_joueur():
    """Crée un nouveau joueur"""
    data = request.json
    
    equipe = get_equipe_by_id(data.get('equipe_id'))
    if not equipe:
        return jsonify({'error': 'Équipe non trouvée'}), 404
    
    poste = data.get('poste', 'Attaquant')
    cls = poste_to_class(poste)
    
    joueur = cls(
        data.get('nom'),
        data.get('prenom'),
        data.get('date_naissance', '1990-01-01'),
        data.get('nationalite', 'Maroc'),
        data.get('genre', 'Homme'),
        int(data.get('taille', 175)),
        int(data.get('poids', 70)),
        int(data.get('numero', 10)),
        data.get('pied_fort', 'Droitier'),
        equipe
    )
    
    equipe.ajouter_joueur(joueur)
    save_joueur(joueur)
    save_equipe(equipe)
    
    return jsonify({
        'id': joueur.id,
        'message': 'Joueur créé avec succès'
    }), 201

@app.route('/api/joueurs/<int:joueur_id>', methods=['PUT'])
def api_update_joueur(joueur_id):
    """Met à jour un joueur"""
    data = request.json
    
    con = get_db()
    cur = con.cursor()
    
    cur.execute("SELECT nom, prenom, poste, numero, pied_fort FROM joueur WHERE id=?", (joueur_id,))
    current = cur.fetchone()
    
    if not current:
        con.close()
        return jsonify({'error': 'Joueur non trouvé'}), 404
    
    cur.execute("""
        UPDATE joueur SET
            nom=?, prenom=?, poste=?, numero=?, pied_fort=?
        WHERE id=?
    """, (
        data.get('nom', current[0]),
        data.get('prenom', current[1]),
        data.get('poste', current[2]),
        data.get('numero', current[3]),
        data.get('pied_fort', current[4]),
        joueur_id
    ))
    
    con.commit()
    con.close()
    
    return jsonify({'message': 'Joueur mis à jour avec succès'})

@app.route('/api/joueurs/<int:joueur_id>/stats', methods=['PUT'])
def api_update_joueur_stats(joueur_id):
    """Met à jour les statistiques d'un joueur"""
    data = request.json or {}

    # ✅ ACCEPTER "buts" DU FRONTEND
    if 'buts' in data and 'nb_buts' not in data:
        data['nb_buts'] = data['buts']

    con = get_db()
    cur = con.cursor()

    fields = []
    values = []

    stats_fields = [
        'matchs_joues', 'minutes_jouees',
        'cartons_jaunes', 'cartons_rouges',
        'nb_arrets', 'buts_encaisses',
        'clean_sheets', 'sorties_aeriennes', 'penalties_arretes',
        'nb_tacles', 'interceptions', 'degagements',
        'duels_gagnes', 'ballons_recuperes',
        'passes_reussies', 'passes_decisives',
        'dribbles_reussis', 'tirs_cadres',
        'nb_buts', 'centres_reussis', 'occasions_creees'
    ]

    for field in stats_fields:
        if field in data:
            fields.append(f"{field}=?")
            values.append(int(data[field]))

    if not fields:
        con.close()
        return jsonify({'error': 'Aucune statistique fournie'}), 400

    values.append(joueur_id)
    query = f"UPDATE joueur SET {', '.join(fields)} WHERE id=?"
    cur.execute(query, values)

    con.commit()
    con.close()

    return jsonify({'message': 'Statistiques mises à jour avec succès'})




@app.route('/api/joueurs/<int:joueur_id>/transfer', methods=['POST'])
def api_transfer_joueur(joueur_id):
    """Transfère un joueur vers une autre équipe"""
    data = request.json
    new_equipe_id = data.get('new_equipe_id')
    
    new_equipe = get_equipe_by_id(new_equipe_id)
    if not new_equipe:
        return jsonify({'error': 'Équipe de destination non trouvée'}), 404
    
    con = get_db()
    cur = con.cursor()
    
    cur.execute("SELECT equipe_id, equipes_precedentes FROM joueur WHERE id=?", (joueur_id,))
    row = cur.fetchone()
    
    if not row:
        con.close()
        return jsonify({'error': 'Joueur non trouvé'}), 404
    
    old_equipe_id = row[0]
    old_equipe = get_equipe_by_id(old_equipe_id)
    
    equipes_precedentes = row[1] or ""
    if old_equipe and old_equipe.nom:
        if equipes_precedentes:
            equipes_precedentes += f",{old_equipe.nom}"
        else:
            equipes_precedentes = old_equipe.nom
    
    cur.execute("""
        UPDATE joueur SET equipe_id=?, equipes_precedentes=?
        WHERE id=?
    """, (new_equipe_id, equipes_precedentes, joueur_id))
    
    con.commit()
    con.close()
    
    return jsonify({
        'message': f'Transfert effectué vers {new_equipe.nom}',
        'new_equipe': new_equipe.nom
    })

@app.route('/api/joueurs/<int:joueur_id>', methods=['DELETE'])
def api_delete_joueur(joueur_id):
    """Supprime un joueur"""
    delete_joueur(joueur_id)
    return jsonify({'message': 'Joueur supprimé avec succès'})



# ==================== API MATCHS ====================

@app.route('/api/matchs', methods=['GET'])
def api_get_matchs():
    """Récupère tous les matchs"""
    try:
        champ = build_championnat_from_db()
        matchs_data = []
        
        for m in champ.matchs:
            matchs_data.append({
                'id': m.id,
                'date': m.date,
                'lieu': m.lieu,
                'equipe1': {
                    'id': m.equipe1.id,
                    'nom': m.equipe1.nom
                },
                'equipe2': {
                    'id': m.equipe2.id,
                    'nom': m.equipe2.nom
                },
                'score1': m.score1,
                'score2': m.score2,
                'statut': m.statut,
                'arbitre': {
                    'id': m.arbitre.id,
                    'nom': f"{m.arbitre.nom} {m.arbitre.prenom}"
                } if m.arbitre else None
            })
        
        return jsonify(matchs_data)
    except:
        return jsonify([])

@app.route('/api/matchs', methods=['POST'])
def api_create_match():
    """Programme un nouveau match"""
    data = request.json
    
    equipe1 = get_equipe_by_id(data.get('equipe1_id'))
    equipe2 = get_equipe_by_id(data.get('equipe2_id'))
    
    if not equipe1 or not equipe2:
        return jsonify({'error': 'Équipes non trouvées'}), 404
    
    if equipe1.id == equipe2.id:
        return jsonify({'error': 'Les deux équipes doivent être différentes'}), 400
    
    arbitre = None
    arbitre_id = data.get('arbitre_id')
    if arbitre_id and arbitre_id != -1:
        arbitres = load_arbitres()
        arbitre = next((a for a in arbitres if a.id == arbitre_id), None)
    elif not arbitre_id or arbitre_id == -1:
        arbitres = load_arbitres()
        arbitre = arbitres[0] if arbitres else None
    
    match = Match(
        equipe1,
        equipe2,
        data.get('lieu'),
        data.get('date'),
        arbitre=arbitre
    )
    
    save_match(match)
    
    return jsonify({
        'id': match.id,
        'message': 'Match programmé avec succès'
    }), 201

@app.route('/api/matchs/<int:match_id>/start', methods=['POST'])
def api_start_match(match_id):
    """Démarre un match"""
    champ = build_championnat_from_db()
    match = next((m for m in champ.matchs if m.id == match_id), None)
    
    if not match:
        return jsonify({'error': 'Match non trouvé'}), 404
    
    match.demarrer()
    if match.arbitre:
        save_arbitre(match.arbitre)
    save_match(match)
    
    return jsonify({'message': 'Match démarré', 'statut': match.statut})

@app.route('/api/matchs/<int:match_id>/finish', methods=['POST'])
def api_finish_match(match_id):
    """Termine un match avec un score"""
    data = request.json
    
    champ = build_championnat_from_db()
    match = next((m for m in champ.matchs if m.id == match_id), None)
    
    if not match:
        return jsonify({'error': 'Match non trouvé'}), 404
    
    score1 = int(data.get('score1', 0))
    score2 = int(data.get('score2', 0))
    
    match.calculer_goals(score1, score2)
    match.terminer()
    
    save_equipe(match.equipe1)
    save_equipe(match.equipe2)
    save_match(match)
    
    return jsonify({
        'message': 'Match terminé',
        'resultat': match.afficher_resultat(),
        'score': f"{score1}-{score2}"
    })

@app.route('/api/matchs/<int:match_id>/simulate', methods=['POST'])
def api_simulate_match(match_id):
    """Simule un match"""
    champ = build_championnat_from_db()
    match = next((m for m in champ.matchs if m.id == match_id), None)
    
    if not match:
        return jsonify({'error': 'Match non trouvé'}), 404
    
    if match.statut == "Programmé":
        match.demarrer()
        if match.arbitre:
            save_arbitre(match.arbitre)
    
    match.simuler()
    match.terminer()
    
    save_equipe(match.equipe1)
    save_equipe(match.equipe2)
    save_match(match)
    
    return jsonify({
        'message': 'Match simulé',
        'resultat': match.afficher_resultat(),
        'score': f"{match.score1}-{match.score2}"
    })

@app.route('/api/matchs/<int:match_id>', methods=['DELETE'])
def api_delete_match(match_id):
    """Supprime un match"""
    con = get_db()
    cur = con.cursor()
    cur.execute("DELETE FROM match WHERE id=?", (match_id,))
    con.commit()
    con.close()
    
    return jsonify({'message': 'Match supprimé avec succès'})

# ==================== API ARBITRES ====================

@app.route('/api/arbitres', methods=['GET'])
def api_get_arbitres():
    """Récupère tous les arbitres"""
    arbitres = load_arbitres()
    
    return jsonify([{
        'id': a.id,
        'nom': a.nom,
        'prenom': a.prenom,
        'categorie': a.categorie,
        'nb_matchs_arbitres': a.nb_matchs_arbitres,
        'cartons_jaunes': a.cartons_jaunes,
        'cartons_rouges': a.cartons_rouges,
        'penalties_siffles': a.penalties_siffles
    } for a in arbitres])

@app.route('/api/arbitres', methods=['POST'])
def api_create_arbitre():
    """Crée un nouvel arbitre"""
    data = request.json
    
    arbitre = Arbitre(
        data.get('nom'),
        data.get('prenom'),
        data.get('date_naissance', '1980-01-01'),
        data.get('nationalite', 'Maroc'),
        data.get('genre', 'Homme'),
        int(data.get('taille', 175)),
        int(data.get('poids', 70)),
        data.get('categorie', 'National')
    )
    
    save_arbitre(arbitre)
    
    return jsonify({
        'id': arbitre.id,
        'message': 'Arbitre créé avec succès'
    }), 201

@app.route('/api/arbitres/<int:arbitre_id>/increment', methods=['POST'])
def api_increment_arbitre_stat(arbitre_id):
    """Incrémente une statistique d'un arbitre"""
    data = request.json
    field = data.get('field')
    
    if field not in ['cartons_jaunes', 'cartons_rouges', 'penalties_siffles']:
        return jsonify({'error': 'Champ invalide'}), 400
    
    con = get_db()
    cur = con.cursor()
    
    cur.execute(f"UPDATE arbitre SET {field} = {field} + 1 WHERE id=?", (arbitre_id,))
    
    con.commit()
    con.close()
    
    return jsonify({'message': 'Statistique mise à jour'})

# ==================== API STAFF ====================

@app.route('/api/staff/entraineur', methods=['POST'])
def api_create_entraineur():
    """Crée un entraîneur"""
    data = request.json
    
    equipe = get_equipe_by_id(data.get('equipe_id'))
    if not equipe:
        return jsonify({'error': 'Équipe non trouvée'}), 404
    
    entraineur = Entraineur(
        data.get('nom'),
        data.get('prenom'),
        data.get('date_naissance', '1975-01-01'),
        data.get('nationalite', 'Maroc'),
        data.get('genre', 'Homme'),
        int(data.get('taille', 175)),
        int(data.get('poids', 75)),
        equipe
    )
    
    save_entraineur(entraineur)
    
    return jsonify({
        'id': entraineur.id,
        'message': 'Entraîneur créé avec succès'
    }), 201

@app.route('/api/staff/president', methods=['POST'])
def api_create_president():
    """Crée un président"""
    data = request.json
    
    equipe = get_equipe_by_id(data.get('equipe_id'))
    if not equipe:
        return jsonify({'error': 'Équipe non trouvée'}), 404
    
    # Vérifier si la colonne objectif existe
    con = get_db()
    cur = con.cursor()
    cur.execute("PRAGMA table_info(president)")
    cols = [c[1] for c in cur.fetchall()]
    
    if 'objectif' not in cols:
        cur.execute("ALTER TABLE president ADD COLUMN objectif TEXT")
        con.commit()
    
    if 'equipe_id' not in cols:
        cur.execute("ALTER TABLE president ADD COLUMN equipe_id INTEGER")
        con.commit()
    
    con.close()
    
    president = President(
        data.get('nom'),
        data.get('prenom'),
        data.get('date_naissance', '1965-01-01'),
        data.get('nationalite', 'Maroc'),
        data.get('genre', 'Homme'),
        int(data.get('taille', 175)),
        int(data.get('poids', 80)),
        equipe,
        None,
        float(data.get('budget', 50000000)),
        data.get('objectif', 'Gagner la Botola')
    )
    
    save_president(president)
    
    return jsonify({
        'id': president.id,
        'message': 'Président créé avec succès'
    }), 201

@app.route('/api/staff/equipe/<int:equipe_id>', methods=['GET'])
def api_get_staff_by_equipe(equipe_id):
    """Récupère le staff d'une équipe"""
    con = get_db()
    cur = con.cursor()
    
    staff = {}
    
    # Entraîneur
    try:
        cur.execute("""
            SELECT id, nom, prenom, nationalite
            FROM entraineur WHERE equipe_id=? LIMIT 1
        """, (equipe_id,))
        coach = cur.fetchone()
        if coach:
            staff['entraineur'] = {
                'id': coach[0],
                'nom': coach[1],
                'prenom': coach[2],
                'nationalite': coach[3]
            }
    except:
        pass
    
    # Président
    try:
        cur.execute("PRAGMA table_info(president)")
        cols = [c[1] for c in cur.fetchall()]
        has_objectif = 'objectif' in cols
        
        if has_objectif:
            cur.execute("""
                SELECT id, nom, prenom, budget, objectif
                FROM president WHERE equipe_id=? LIMIT 1
            """, (equipe_id,))
        else:
            cur.execute("""
                SELECT id, nom, prenom, budget
                FROM president WHERE equipe_id=? LIMIT 1
            """, (equipe_id,))
        
        pres = cur.fetchone()
        if pres:
            staff['president'] = {
                'id': pres[0],
                'nom': pres[1],
                'prenom': pres[2],
                'budget': pres[3],
                'objectif': pres[4] if has_objectif and len(pres) > 4 else "Non défini"
            }
    except:
        pass
    
    con.close()
    
    return jsonify(staff)

# ==================== UTILITAIRES ====================

def poste_to_class(poste: str):
    """Convertit un nom de poste en classe"""
    p = poste.lower()
    if p.startswith("g"):
        return Gardien
    if p.startswith("d"):
        return Defenseur
    if p.startswith("m"):
        return Milieu
    return Attaquant

# ==================== LANCEMENT ====================

if __name__ == '__main__':
    print("=" * 70)
    print("⚽ BOTOLA PRO — Application Web de Gestion du Championnat Marocain")
    print("=" * 70)
    print("✅ Serveur démarré avec succès")
    print("🌐 Accès local: http://localhost:5000")
    print("🌐 Accès réseau: http://0.0.0.0:5000")
    print("=" * 70)
    app.run(debug=True, host='0.0.0.0', port=5000)
