const API_URL = 'http://127.0.0.1:8000/api/livres';
const HEADERS = { 'Accept': 'application/json', 'Content-Type': 'application/json' };

const modal = new bootstrap.Modal(document.getElementById('modalLivre'));
const form = document.getElementById('formLivre');
let livres = [];

function esc(texte) {
    const d = document.createElement('div');
    d.textContent = texte;
    return d.innerHTML;
}

// 6.e : messages de succès / erreur
function afficherAlerte(message, type = 'success') {
    const zone = document.getElementById('alertes');
    zone.innerHTML = `<div class="alert alert-${type} alert-dismissible fade show">
        ${esc(message)}<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>`;
}

// 6.a : consulter le catalogue
async function chargerLivres() {
    try {
        const res = await fetch(API_URL, { headers: HEADERS });
        const json = await res.json();
        livres = json.data;
        const corps = document.getElementById('tableLivres');
        if (livres.length === 0) {
            corps.innerHTML = '<tr><td colspan="6" class="text-center">Aucun livre</td></tr>';
            return;
        }
        corps.innerHTML = livres.map(l => `
            <tr>
                <td>${l.id}</td>
                <td>${esc(l.titre)}</td>
                <td>${esc(l.auteur)}</td>
                <td>${l.prix}</td>
                <td>${l.quantite}</td>
                <td>
                    <button class="btn btn-sm btn-warning" data-action="modifier" data-id="${l.id}">Modifier</button>
                    <button class="btn btn-sm btn-danger" data-action="supprimer" data-id="${l.id}">Supprimer</button>
                </td>
            </tr>`).join('');
    } catch (e) {
        afficherAlerte("Impossible de joindre l'API. Le serveur Laravel est-il démarré ?", 'danger');
    }
}

function ouvrirFormulaire(livre = null) {
    document.getElementById('erreursForm').innerHTML = '';
    document.getElementById('titreModal').textContent = livre ? 'Modifier le livre' : 'Ajouter un livre';
    document.getElementById('livreId').value = livre ? livre.id : '';
    document.getElementById('titre').value = livre ? livre.titre : '';
    document.getElementById('auteur').value = livre ? livre.auteur : '';
    document.getElementById('prix').value = livre ? livre.prix : '';
    document.getElementById('quantite').value = livre ? livre.quantite : '';
    modal.show();
}

// 6.b et 6.c : ajouter (POST) ou modifier (PUT)
form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const id = document.getElementById('livreId').value;
    const donnees = {
        titre: document.getElementById('titre').value,
        auteur: document.getElementById('auteur').value,
        prix: document.getElementById('prix').value,
        quantite: document.getElementById('quantite').value
    };

    try {
        const res = await fetch(id ? `${API_URL}/${id}` : API_URL, {
            method: id ? 'PUT' : 'POST',
            headers: HEADERS,
            body: JSON.stringify(donnees)
        });
        const json = await res.json();

        if (res.ok) {
            modal.hide();
            afficherAlerte(id ? 'Livre modifié avec succès.' : 'Livre ajouté avec succès.');
            chargerLivres();
        } else if (res.status === 422) {
            const messages = Object.values(json.errors).flat();
            document.getElementById('erreursForm').innerHTML =
                `<div class="alert alert-danger"><ul class="mb-0">${messages.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>`;
        } else {
            modal.hide();
            afficherAlerte(json.message || 'Une erreur est survenue.', 'danger');
        }
    } catch (e) {
        afficherAlerte("Impossible de joindre l'API.", 'danger');
    }
});

// 6.c et 6.d : boutons Modifier / Supprimer
document.getElementById('tableLivres').addEventListener('click', async (event) => {
    const bouton = event.target.closest('button');
    if (!bouton) return;
    const id = Number(bouton.dataset.id);

    if (bouton.dataset.action === 'modifier') {
        ouvrirFormulaire(livres.find(l => l.id === id));
    }

    if (bouton.dataset.action === 'supprimer') {
        if (!confirm('Voulez-vous vraiment supprimer ce livre ?')) return;
        try {
            const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE', headers: HEADERS });
            const json = await res.json();
            afficherAlerte(json.message, res.ok ? 'success' : 'danger');
            chargerLivres();
        } catch (e) {
            afficherAlerte("Impossible de joindre l'API.", 'danger');
        }
    }
});

document.getElementById('btnAjouter').addEventListener('click', () => ouvrirFormulaire());

chargerLivres();