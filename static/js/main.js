// main.js - JavaScript principal pour Botola Pro

// ========== CONFIGURATION GLOBALE ==========
const API_BASE_URL = '';

// ========== UTILITAIRES ==========

/**
 * Affiche une notification
 */
function showNotification(message, type = 'success') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    const container = document.querySelector('.main-container');
    if (container) {
        container.insertBefore(alertDiv, container.firstChild);
        
        setTimeout(() => {
            alertDiv.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => alertDiv.remove(), 300);
        }, 3000);
    }
}

/**
 * Affiche un overlay de chargement
 */
function showLoading() {
    const overlay = document.createElement('div');
    overlay.className = 'loading-overlay';
    overlay.id = 'loading-overlay';
    overlay.innerHTML = '<div class="loading"></div>';
    document.body.appendChild(overlay);
}

/**
 * Masque l'overlay de chargement
 */
function hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.remove();
    }
}

/**
 * Effectue une requête API
 */
async function apiRequest(url, options = {}) {
    try {
        const response = await fetch(API_BASE_URL + url, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Une erreur est survenue');
        }
        
        return data;
    } catch (error) {
        console.error('Erreur API:', error);
        throw error;
    }
}

/**
 * Confirme une action
 */
function confirmAction(message) {
    return confirm(message);
}

/**
 * Affiche/masque un modal
 */
function toggleModal(modalId, show = true) {
    const modal = document.getElementById(modalId);
    if (modal) {
        if (show) {
            modal.classList.add('active');
        } else {
            modal.classList.remove('active');
        }
    }
}

// ========== GESTION DES ÉQUIPES ==========

/**
 * Charge et affiche les équipes
 */
async function loadEquipes() {
    try {
        showLoading();
        const equipes = await apiRequest('/api/equipes');
        
        const tbody = document.getElementById('equipes-tbody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        equipes.forEach(equipe => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="text-center">${equipe.id}</td>
                <td><strong>${equipe.nom}</strong></td>
                <td>${equipe.ville}</td>
                <td class="text-center">${equipe.matchs_joues}</td>
                <td class="text-center">${equipe.victoires}</td>
                <td class="text-center">${equipe.nuls}</td>
                <td class="text-center">${equipe.defaites}</td>
                <td class="text-center">${equipe.buts_marques}</td>
                <td class="text-center">${equipe.buts_encaisses}</td>
                <td class="text-center"><strong>${equipe.points}</strong></td>
                <td>
                    <div class="btn-group">
                        <button class="btn btn-sm btn-primary" onclick="editEquipe(${equipe.id})">✏️ Modifier</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteEquipe(${equipe.id})">🗑️ Supprimer</button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
    } catch (error) {
        showNotification('Erreur lors du chargement des équipes: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

/**
 * Crée une nouvelle équipe
 */
async function createEquipe() {
    const nom = document.getElementById('equipe-nom').value.trim();
    const ville = document.getElementById('equipe-ville').value.trim();
    
    if (!nom || !ville) {
        showNotification('Veuillez remplir tous les champs', 'warning');
        return;
    }
    
    try {
        showLoading();
        await apiRequest('/api/equipes', {
            method: 'POST',
            body: JSON.stringify({ nom, ville })
        });
        
        showNotification('Équipe créée avec succès', 'success');
        document.getElementById('equipe-form').reset();
        await loadEquipes();
        
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

/**
 * Modifie une équipe
 */
async function editEquipe(id) {
    try {
        const equipe = await apiRequest(`/api/equipes/${id}`);
        
        document.getElementById('edit-equipe-id').value = equipe.id;
        document.getElementById('edit-equipe-nom').value = equipe.nom;
        document.getElementById('edit-equipe-ville').value = equipe.ville;
        
        toggleModal('edit-equipe-modal', true);
        
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    }
}

/**
 * Sauvegarde les modifications d'une équipe
 */
async function updateEquipe() {
    const id = document.getElementById('edit-equipe-id').value;
    const nom = document.getElementById('edit-equipe-nom').value.trim();
    const ville = document.getElementById('edit-equipe-ville').value.trim();
    
    if (!nom || !ville) {
        showNotification('Veuillez remplir tous les champs', 'warning');
        return;
    }
    
    try {
        showLoading();
        await apiRequest(`/api/equipes/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ nom, ville })
        });
        
        showNotification('Équipe mise à jour avec succès', 'success');
        toggleModal('edit-equipe-modal', false);
        await loadEquipes();
        
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

/**
 * Supprime une équipe
 */
async function deleteEquipe(id) {
    if (!confirmAction('Voulez-vous vraiment supprimer cette équipe ?\nLes matchs associés seront également supprimés.')) {
        return;
    }
    
    try {
        showLoading();
        await apiRequest(`/api/equipes/${id}`, {
            method: 'DELETE'
        });
        
        showNotification('Équipe supprimée avec succès', 'success');
        await loadEquipes();
        
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

/**
 * Remet à zéro les stats d'une équipe
 */
async function resetEquipeStats(id) {
    if (!confirmAction('Remettre à zéro toutes les statistiques de cette équipe ?')) {
        return;
    }
    
    try {
        showLoading();
        await apiRequest(`/api/equipes/${id}/reset`, {
            method: 'POST'
        });
        
        showNotification('Statistiques remises à zéro', 'success');
        await loadEquipes();
        
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

// ========== GESTION DES JOUEURS ==========

/**
 * Charge les joueurs d'une équipe
 */
async function loadJoueurs() {
    const equipeId = document.getElementById('select-equipe').value;

    if (!equipeId) {
        showNotification('Veuillez sélectionner une équipe', 'warning');
        return;
    }

    try {
        showLoading();
        const joueurs = await apiRequest(`/api/joueurs/equipe/${equipeId}`);

        const tbody = document.getElementById('joueurs-tbody');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (joueurs.length === 0) {
            tbody.innerHTML =
                '<tr><td colspan="10" class="text-center">Aucun joueur dans cette équipe</td></tr>';
            return;
        }

        joueurs.forEach(joueur => {
            const tr = document.createElement('tr');

            // 🔴 ICI EST LA CORRECTION IMPORTANTE
            tr.setAttribute('data-nom', joueur.nom.toLowerCase());
            tr.setAttribute('data-prenom', joueur.prenom.toLowerCase());
            tr.setAttribute('data-pied', joueur.pied_fort);

            tr.innerHTML = `
                <td class="text-center">${joueur.id}</td>
                <td><strong>${joueur.nom}</strong></td>
                <td>${joueur.prenom}</td>
                <td><span class="badge badge-purple">${joueur.poste}</span></td>
                <td class="text-center"><strong>${joueur.numero}</strong></td>
                <td>${joueur.pied_fort}</td>
                <td>${joueur.nationalite}</td>
                <td class="text-center">${joueur.matchs_joues}</td>
                <td class="text-center">${joueur.buts}</td>
                <td>
                    <div class="btn-group">
                        <button class="btn btn-sm btn-primary" onclick="viewJoueur(${joueur.id})">👁️ Voir</button>
                        <button class="btn btn-sm btn-secondary" onclick="editJoueurStats(${joueur.id})">✏️</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteJoueur(${joueur.id})">🗑️</button>
                    </div>
                </td>
            `;

            tbody.appendChild(tr);
        });

    } catch (error) {
        showNotification(
            'Erreur lors du chargement des joueurs: ' + error.message,
            'error'
        );
    } finally {
        hideLoading();
    }
}

/**
 * Crée un nouveau joueur
 */
async function createJoueur() {
    const equipeId = document.getElementById('joueur-equipe').value;
    const nom = document.getElementById('joueur-nom').value.trim();
    const prenom = document.getElementById('joueur-prenom').value.trim();
    const poste = document.getElementById('joueur-poste').value;
    const numero = document.getElementById('joueur-numero').value;
    const piedFort = document.getElementById('joueur-pied').value;
    const nationalite = document.getElementById('joueur-nationalite').value.trim();
    
    if (!equipeId || !nom || !prenom || !poste) {
        showNotification('Veuillez remplir tous les champs obligatoires', 'warning');
        return;
    }
    
    try {
        showLoading();
        await apiRequest('/api/joueurs', {
            method: 'POST',
            body: JSON.stringify({
                equipe_id: equipeId,
                nom,
                prenom,
                poste,
                numero: parseInt(numero),
                pied_fort: piedFort,
                nationalite: nationalite || 'Maroc'
            })
        });
        
        showNotification('Joueur créé avec succès', 'success');
        document.getElementById('joueur-form').reset();
        toggleModal('add-joueur-modal', false);
        
        // Recharger si on est sur la même équipe
        if (document.getElementById('select-equipe').value === equipeId) {
            await loadJoueurs();
        }
        
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

/**
 * Affiche les détails d'un joueur
 */
async function viewJoueur(id) {
    try {
        showLoading();
        const joueur = await apiRequest(`/api/joueurs/${id}`);
        
        const statsHTML = Object.entries(joueur.stats)
            .map(([key, value]) => `
                <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid rgba(139, 44, 255, 0.1);">
                    <span>${key.replace(/_/g, ' ').toUpperCase()}:</span>
                    <strong>${value}</strong>
                </div>
            `).join('');
        
        document.getElementById('view-joueur-content').innerHTML = `
            <div class="card">
                <h3>${joueur.nom} ${joueur.prenom}</h3>
                <p><strong>Poste:</strong> ${joueur.poste} | <strong>Numéro:</strong> ${joueur.numero}</p>
                <p><strong>Nationalité:</strong> ${joueur.nationalite} | <strong>Pied:</strong> ${joueur.pied_fort}</p>
                <hr style="border-color: rgba(139, 44, 255, 0.3); margin: 1rem 0;">
                <h4 class="mb-3">Statistiques</h4>
                ${statsHTML}
            </div>
        `;
        
        toggleModal('view-joueur-modal', true);
        
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

/**
 * Supprime un joueur
 */
async function deleteJoueur(id) {
    if (!confirmAction('Voulez-vous vraiment supprimer ce joueur ?')) {
        return;
    }
    
    try {
        showLoading();
        await apiRequest(`/api/joueurs/${id}`, {
            method: 'DELETE'
        });
        
        showNotification('Joueur supprimé avec succès', 'success');
        await loadJoueurs();
        
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}




// =======================
// 📊 RÉGLER STATS JOUEUR
// =======================
// ✏️ Ouvre le modal stats et remplit les champs
async function editJoueur(id) {
    try {
        showLoading();
        const joueur = await apiRequest(`/api/joueurs/${id}`);

        document.getElementById('stats-joueur-id').value = joueur.id;
        document.getElementById('stats-joueur-matchs').value = joueur.stats.matchs_joues ?? 0;
        document.getElementById('stats-joueur-buts').value = (joueur.stats.buts ?? joueur.stats.nb_buts ?? 0);

        toggleModal('stats-joueur-modal', true);
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

// 💾 Enregistre les stats
async function updateJoueurStats() {
    const id = document.getElementById('stats-joueur-id').value;

    const data = {
        matchs_joues: parseInt(document.getElementById('stats-joueur-matchs').value || "0"),
        buts: parseInt(document.getElementById('stats-joueur-buts').value || "0") // ✅ on envoie "buts"
    };

    try {
        showLoading();
        await apiRequest(`/api/joueurs/${id}/stats`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });

        showNotification('Stats mises à jour ✅', 'success');
        toggleModal('stats-joueur-modal', false);
        await loadJoueurs();
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

async function updateJoueurStats() {
    const id = document.getElementById('stats-joueur-id').value;

    const data = {
        buts: parseInt(document.getElementById('stats-joueur-buts').value),
        matchs_joues: parseInt(document.getElementById('stats-joueur-matchs').value)
    };

    try {
        showLoading();

        await apiRequest(`/api/joueurs/${id}/stats`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });

        showNotification('Statistiques mises à jour', 'success');
        toggleModal('stats-joueur-modal', false);
        await loadJoueurs();

    } catch (error) {
        showNotification('Erreur : ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

async function editJoueurStats(id) {
    try {
        showLoading();

        const joueur = await apiRequest(`/api/joueurs/${id}`);
        const s = joueur.stats;

        document.getElementById("stats-joueur-id").value = id;

        Object.keys(s).forEach(key => {
            const input = document.getElementById(`stats-${key}`);
            if (input) {
                input.value = s[key];
            }
        });

        toggleModal("edit-stats-modal", true);

    } catch (error) {
        showNotification("Erreur : " + error.message, "error");
    } finally {
        hideLoading();
    }
}


async function saveJoueurStats() {
    const id = document.getElementById("stats-joueur-id").value;

    const fields = [
        "matchs_joues", "minutes_jouees",
        "cartons_jaunes", "cartons_rouges",
        "nb_buts", "tirs_cadres",
        "passes_decisives", "passes_reussies",
        "occasions_creees", "centres_reussis",
        "dribbles_reussis",
        "nb_tacles", "interceptions",
        "duels_gagnes", "ballons_recuperes",
        "degagements",
        "nb_arrets", "buts_encaisses",
        "clean_sheets", "sorties_aeriennes",
        "penalties_arretes"
    ];

    const data = {};

    fields.forEach(f => {
        const el = document.getElementById(`stats-${f}`);
        if (el) {
            data[f] = parseInt(el.value || 0);
        }
    });

    try {
        showLoading();

        await apiRequest(`/api/joueurs/${id}/stats`, {
            method: "PUT",
            body: JSON.stringify(data)
        });

        showNotification("Statistiques mises à jour ✔", "success");
        toggleModal("edit-stats-modal", false);
        loadJoueurs();

    } catch (error) {
        showNotification("Erreur : " + error.message, "error");
    } finally {
        hideLoading();
    }
}

// ========== GESTION DES MATCHS ==========

/**
 * Charge et affiche les matchs
 */
async function loadMatchs() {
    try {
        showLoading();
        const matchs = await apiRequest('/api/matchs');
        
        const tbody = document.getElementById('matchs-tbody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        if (matchs.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center">Aucun match programmé</td></tr>';
            return;
        }
        
        matchs.forEach(match => {
            let statusBadge = '';
            if (match.statut === 'Programmé') {
                statusBadge = '<span class="badge badge-warning">Programmé</span>';
            } else if (match.statut === 'En cours') {
                statusBadge = '<span class="badge badge-info">En cours</span>';
            } else if (match.statut === 'Terminé') {
                statusBadge = '<span class="badge badge-success">Terminé</span>';
            }
            
            const score = match.statut !== 'Programmé' ? `${match.score1} - ${match.score2}` : '-';
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="text-center">${match.id}</td>
                <td>${match.date}</td>
                <td>${match.lieu}</td>
                <td><strong>${match.equipe1.nom}</strong></td>
                <td><strong>${match.equipe2.nom}</strong></td>
                <td class="text-center"><strong>${score}</strong></td>
                <td class="text-center">${statusBadge}</td>
                <td>
                    <div class="btn-group">
                        ${match.statut === 'Programmé' ? 
                            `<button class="btn btn-sm btn-success" onclick="startMatch(${match.id})">▶️ Démarrer</button>` : ''}
                        ${match.statut === 'En cours' || match.statut === 'Programmé' ? 
                            `<button class="btn btn-sm btn-primary" onclick="finishMatch(${match.id})">⚽ Terminer</button>` : ''}
                        <button class="btn btn-sm btn-secondary" onclick="simulateMatch(${match.id})">🎲 Simuler</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteMatch(${match.id})">🗑️</button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
    } catch (error) {
        showNotification('Erreur lors du chargement des matchs: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

/**
 * Crée un nouveau match
 */
async function createMatch() {
    const equipe1Id = document.getElementById('match-equipe1').value;
    const equipe2Id = document.getElementById('match-equipe2').value;
    const lieu = document.getElementById('match-lieu').value.trim();
    const date = document.getElementById('match-date').value;
    const arbitreId = document.getElementById('match-arbitre').value;
    
    if (!equipe1Id || !equipe2Id || !lieu || !date) {
        showNotification('Veuillez remplir tous les champs', 'warning');
        return;
    }
    
    if (equipe1Id === equipe2Id) {
        showNotification('Les deux équipes doivent être différentes', 'warning');
        return;
    }
    
    try {
        showLoading();
        await apiRequest('/api/matchs', {
            method: 'POST',
            body: JSON.stringify({
                equipe1_id: parseInt(equipe1Id),
                equipe2_id: parseInt(equipe2Id),
                lieu,
                date,
                arbitre_id: parseInt(arbitreId) || -1
            })
        });
        
        showNotification('Match programmé avec succès', 'success');
        document.getElementById('match-form').reset();
        await loadMatchs();
        
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

/**
 * Démarre un match
 */
async function startMatch(id) {
    try {
        showLoading();
        await apiRequest(`/api/matchs/${id}/start`, {
            method: 'POST'
        });
        
        showNotification('Match démarré', 'success');
        await loadMatchs();
        
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

/**
 * Termine un match avec un score
 */
async function finishMatch(id) {
    const score1 = prompt('Score de l\'équipe 1:', '0');
    const score2 = prompt('Score de l\'équipe 2:', '0');
    
    if (score1 === null || score2 === null) return;
    
    try {
        showLoading();
        const result = await apiRequest(`/api/matchs/${id}/finish`, {
            method: 'POST',
            body: JSON.stringify({
                score1: parseInt(score1),
                score2: parseInt(score2)
            })
        });
        
        showNotification(result.resultat, 'success');
        await loadMatchs();
        
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

/**
 * Simule un match
 */
async function simulateMatch(id) {
    if (!confirmAction('Simuler ce match automatiquement ?')) {
        return;
    }
    
    try {
        showLoading();
        const result = await apiRequest(`/api/matchs/${id}/simulate`, {
            method: 'POST'
        });
        
        showNotification(result.resultat, 'success');
        await loadMatchs();
        
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

/**
 * Supprime un match
 */
async function deleteMatch(id) {
    if (!confirmAction('Voulez-vous vraiment supprimer ce match ?')) {
        return;
    }
    
    try {
        showLoading();
        await apiRequest(`/api/matchs/${id}`, {
            method: 'DELETE'
        });
        
        showNotification('Match supprimé avec succès', 'success');
        await loadMatchs();
        
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

// ========== GESTION DU STAFF ==========

/**
 * Charge les arbitres
 */
async function loadArbitres() {
    try {
        showLoading();
        const arbitres = await apiRequest('/api/arbitres');
        
        const tbody = document.getElementById('arbitres-tbody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        arbitres.forEach(arbitre => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="text-center">${arbitre.id}</td>
                <td><strong>${arbitre.nom}</strong></td>
                <td>${arbitre.prenom}</td>
                <td><span class="badge badge-purple">${arbitre.categorie}</span></td>
                <td class="text-center">${arbitre.nb_matchs_arbitres}</td>
                <td class="text-center">${arbitre.cartons_jaunes}</td>
                <td class="text-center">${arbitre.cartons_rouges}</td>
                <td class="text-center">${arbitre.penalties_siffles}</td>
                <td>
                    <div class="btn-group">
                        <button class="btn btn-sm btn-secondary" onclick="incrementArbitreStat(${arbitre.id}, 'cartons_jaunes')">🟨</button>
                        <button class="btn btn-sm btn-secondary" onclick="incrementArbitreStat(${arbitre.id}, 'cartons_rouges')">🟥</button>
                        <button class="btn btn-sm btn-secondary" onclick="incrementArbitreStat(${arbitre.id}, 'penalties_siffles')">⚽</button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
    } catch (error) {
        showNotification('Erreur lors du chargement des arbitres: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

/**
 * Crée un nouvel arbitre
 */
async function createArbitre() {
    const nom = document.getElementById('arbitre-nom').value.trim();
    const prenom = document.getElementById('arbitre-prenom').value.trim();
    const categorie = document.getElementById('arbitre-categorie').value;
    
    if (!nom || !prenom) {
        showNotification('Veuillez remplir tous les champs', 'warning');
        return;
    }
    
    try {
        showLoading();
        await apiRequest('/api/arbitres', {
            method: 'POST',
            body: JSON.stringify({ nom, prenom, categorie })
        });
        
        showNotification('Arbitre créé avec succès', 'success');
        document.getElementById('arbitre-form').reset();
        await loadArbitres();
        
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

/**
 * Incrémente une stat d'arbitre
 */
async function incrementArbitreStat(id, field) {
    try {
        await apiRequest(`/api/arbitres/${id}/increment`, {
            method: 'POST',
            body: JSON.stringify({ field })
        });
        
        await loadArbitres();
        
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    }
}

/**
 * Crée un entraîneur
 */
async function createEntraineur() {
    const equipeId = document.getElementById('entraineur-equipe').value;
    const nom = document.getElementById('entraineur-nom').value.trim();
    const prenom = document.getElementById('entraineur-prenom').value.trim();
    
    if (!equipeId || !nom || !prenom) {
        showNotification('Veuillez remplir tous les champs', 'warning');
        return;
    }
    
    try {
        showLoading();
        await apiRequest('/api/staff/entraineur', {
            method: 'POST',
            body: JSON.stringify({
                equipe_id: parseInt(equipeId),
                nom,
                prenom
            })
        });
        
        showNotification('Entraîneur créé avec succès', 'success');
        document.getElementById('entraineur-form').reset();
        
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

/**
 * Crée un président
 */
async function createPresident() {
    const equipeId = document.getElementById('president-equipe').value;
    const nom = document.getElementById('president-nom').value.trim();
    const prenom = document.getElementById('president-prenom').value.trim();
    const budget = document.getElementById('president-budget').value;
    const objectif = document.getElementById('president-objectif').value.trim();
    
    if (!equipeId || !nom || !prenom) {
        showNotification('Veuillez remplir tous les champs obligatoires', 'warning');
        return;
    }
    
    try {
        showLoading();
        await apiRequest('/api/staff/president', {
            method: 'POST',
            body: JSON.stringify({
                equipe_id: parseInt(equipeId),
                nom,
                prenom,
                budget: parseFloat(budget) || 50000000,
                objectif: objectif || 'Gagner la Botola'
            })
        });
        
        showNotification('Président créé avec succès', 'success');
        document.getElementById('president-form').reset();
        
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

/**
 * Affiche le staff d'une équipe
 */
async function showStaffByEquipe() {
    const equipeId = document.getElementById('staff-equipe').value;
    
    if (!equipeId) {
        showNotification('Veuillez sélectionner une équipe', 'warning');
        return;
    }
    
    try {
        showLoading();
        const staff = await apiRequest(`/api/staff/equipe/${equipeId}`);
        
        const tbody = document.getElementById('staff-equipe-tbody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        if (staff.entraineur) {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><span class="badge badge-success">👨‍🏫 Entraîneur</span></td>
                <td><strong>${staff.entraineur.nom} ${staff.entraineur.prenom}</strong> - ${staff.entraineur.nationalite}</td>
            `;
            tbody.appendChild(tr);
        }
        
        if (staff.president) {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><span class="badge badge-info">👔 Président</span></td>
                <td><strong>${staff.president.nom} ${staff.president.prenom}</strong> - Budget: ${staff.president.budget.toLocaleString()} MAD - Objectif: ${staff.president.objectif}</td>
            `;
            tbody.appendChild(tr);
        }
        
        if (!staff.entraineur && !staff.president) {
            tbody.innerHTML = '<tr><td colspan="2" class="text-center">Aucun staff enregistré pour cette équipe</td></tr>';
        }
        
    } catch (error) {
        showNotification('Erreur: ' + error.message, 'error');
    } finally {
        hideLoading();
    }
}

// ========== INITIALISATION ==========

document.addEventListener('DOMContentLoaded', function() {
    // Gestion des fermetures de modals
    document.querySelectorAll('.modal-close, .btn-cancel').forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) {
                modal.classList.remove('active');
            }
        });
    });
    
    // Fermer le modal en cliquant en dehors
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });
    
    // Définir la date du jour par défaut
    const dateInputs = document.querySelectorAll('input[type="date"]');
    dateInputs.forEach(input => {
        if (!input.value) {
            input.value = new Date().toISOString().split('T')[0];
        }
    });
    
    console.log('✅ Botola Pro Web - Application chargée avec succès');
});
