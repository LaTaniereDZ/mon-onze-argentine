// On fait le lien avec tes tableaux du fichier joueurs.js
const dicoJoueurs = {
    'Gardien': gardiens,
    'Défenseur': defenseurs,
    'Milieu': milieux,
    'Attaquant': attaquants
};

// Configuration des postes selon la formation

const configFormations = {
    '4-3-3': ['Gardien', 'Défenseur', 'Défenseur', 'Défenseur', 'Défenseur', 'Milieu', 'Milieu', 'Milieu', 'Attaquant', 'Attaquant', 'Attaquant'],
    '4-4-2': ['Gardien', 'Défenseur', 'Défenseur', 'Défenseur', 'Défenseur', 'Milieu', 'Milieu', 'Milieu', 'Milieu', 'Attaquant', 'Attaquant'],
    '3-5-2': ['Gardien', 'Défenseur', 'Défenseur', 'Défenseur', 'Latéral', 'Milieu', 'Milieu', 'Milieu', 'Latéral', 'Attaquant', 'Attaquant']
};

let formationActuelle = [];
let slotsRemplis = new Array(11).fill(null);
let slotEnCours = null;

// Étape 1 : Choix de la formation
function choisirFormation(nom) {
    document.getElementById('titre-formation').innerText = "Formation : " + nom;
    formationActuelle = configFormations[nom];
    slotsRemplis = new Array(11).fill(null); // On remet le terrain à zéro
    
    majTerrainInteractif();
    
    document.getElementById('etape-formation').classList.remove('active');
    document.getElementById('etape-terrain').classList.add('active');
}

// Retourner au choix de formation
function changerFormation() {
    document.getElementById('etape-terrain').classList.remove('active');
    document.getElementById('etape-formation').classList.add('active');
}

// Étape 2 : Dessiner les "cases" vides ou remplies
// Étape 2 : Dessiner les "cases" vides ou remplies directement sur le terrain
function majTerrainInteractif() {
    const terrain = document.getElementById('terrain-interactif');
    
    // On crée les 4 lignes du terrain interactif
    terrain.innerHTML = `
        <div class="ligne-interactive" id="ligne-int-attaque"></div>
        <div class="ligne-interactive" id="ligne-int-milieu"></div>
        <div class="ligne-interactive" id="ligne-int-defense"></div>
        <div class="ligne-interactive" id="ligne-int-gardien"></div>
    `;
    
    formationActuelle.forEach((poste, index) => {
        const joueur = slotsRemplis[index];
        const div = document.createElement('div');
        div.className = 'slot-joueur';
        
        if (joueur) {
            div.classList.add('rempli');
            div.innerHTML = `
                <img src="${joueur.photo}" class="slot-photo" onerror="this.src='logos/placeholder.png'">
                <div class="slot-nom">${joueur.nom}</div>
                <div class="slot-remove" onclick="retirerJoueur(${index}, event)">✕</div>
            `;
            // Clic sur un slot rempli ouvre la modale pour le changer
            div.onclick = (e) => {
                if(!e.target.classList.contains('slot-remove')) ouvrirModal(poste, index);
            };
        } else {
            div.innerHTML = `<div class="slot-plus">+</div><div class="slot-poste">${poste}</div>`;
            div.onclick = () => ouvrirModal(poste, index);
        }
        
        // On place la case dans la bonne ligne sur le terrain
        
        if (poste === 'Attaquant') document.getElementById('ligne-int-attaque').appendChild(div);
        else if (poste === 'Milieu' || poste === 'Latéral') document.getElementById('ligne-int-milieu').appendChild(div);
        else if (poste === 'Défenseur') document.getElementById('ligne-int-defense').appendChild(div);
        else if (poste === 'Gardien') document.getElementById('ligne-int-gardien').appendChild(div);
    });
}

// Ouvrir la liste des joueurs disponibles pour ce poste
function ouvrirModal(poste, index) {
    slotEnCours = index;
    const modal = document.getElementById('modal-joueurs');
    const conteneurListe = document.getElementById('liste-choix-modal');
    
    // Titre adapté si c'est un poste libre
    const nomPosteAffiche = poste === 'Latéral' ? 'Joueur de couloir' : poste;
    document.getElementById('modal-titre').innerText = `Choisir un ${nomPosteAffiche}`;
    
    conteneurListe.innerHTML = '';
    
    // Si le poste est "Libre", on combine Défenseurs, Milieux et Attaquants
    let joueursDuPoste = [];
    if (poste === 'Latéral') {
        joueursDuPoste = [...defenseurs, ...milieux, ...attaquants];
    } else {
        joueursDuPoste = dicoJoueurs[poste];
    }
    
    joueursDuPoste.forEach(joueur => {
        const dejaChoisi = slotsRemplis.some(s => s && s.nom === joueur.nom);
        
        const div = document.createElement('div');
        div.className = 'carte-choix' + (dejaChoisi ? ' grise' : '');
        div.innerHTML = `
            <img src="${joueur.photo}" class="carte-photo" onerror="this.src='logos/placeholder.png'">
            <div class="carte-infos">
                <span class="carte-nom">${joueur.nom}</span>
                <span class="carte-club">${joueur.club}</span>
            </div>
            <img src="${joueur.logo}" class="carte-logo" onerror="this.style.opacity='0'">
        `;
        
        if (!dejaChoisi) {
            div.onclick = () => selectionnerJoueur(joueur);
        }
        conteneurListe.appendChild(div);
    });
    
    modal.style.display = 'flex';
}

function fermerModal() {
    document.getElementById('modal-joueurs').style.display = 'none';
    slotEnCours = null;
}

// Fermer la modale si on clique en dehors
window.onclick = function(event) {
    const modal = document.getElementById('modal-joueurs');
    if (event.target == modal) {
        fermerModal();
    }
}

function selectionnerJoueur(joueur) {
    slotsRemplis[slotEnCours] = joueur;
    majTerrainInteractif();
    fermerModal();
}

function retirerJoueur(index, event) {
    event.stopPropagation(); // Évite de rouvrir la modale en cliquant sur la croix
    slotsRemplis[index] = null;
    majTerrainInteractif();
}

// --- CAPTURE ET GÉNÉRATION IMAGE ---
function genererVisuelXI() {
    // Vérifier si le onze est complet
    if (slotsRemplis.includes(null)) {
        alert("Veuillez remplir les 11 postes avant de générer votre équipe !");
        return;
    }

    console.log("Démarrage de la capture...");

    // Vider le terrain visuel
    document.getElementById('ligne-attaque').innerHTML = '';
    document.getElementById('ligne-milieu').innerHTML = '';
    document.getElementById('ligne-defense').innerHTML = '';
    document.getElementById('ligne-gardien').innerHTML = '';

    // Remplir le terrain visuel en flexbox
    formationActuelle.forEach((poste, index) => {
        const joueur = slotsRemplis[index];
        const html = `
            <div class="joueur-terrain">
                <img src="${joueur.photo}" onerror="this.src='logos/placeholder.png'">
                <span>${joueur.nom}</span>
            </div>
        `;
        
        if (poste === 'Gardien') document.getElementById('ligne-gardien').innerHTML += html;
        else if (poste === 'Défenseur') document.getElementById('ligne-defense').innerHTML += html;
        else if (poste === 'Milieu' || poste === 'Latéral') document.getElementById('ligne-milieu').innerHTML += html;
        else if (poste === 'Attaquant') document.getElementById('ligne-attaque').innerHTML += html;
    });

    const zone = document.getElementById('zone-a-capturer');
    zone.style.display = 'block'; 

    html2canvas(zone, { 
        backgroundColor: '#1a1a1a', 
        scale: 3, 
        useCORS: true 
    }).then(canvas => {
        const imageFinaleConteneur = document.getElementById('image-finale');
        imageFinaleConteneur.innerHTML = '';
        imageFinaleConteneur.appendChild(canvas);
        
        zone.style.display = 'none'; 
        
        document.getElementById('resultat').style.display = 'block';
        document.getElementById('resultat').classList.add('resultat-visible'); 
        document.getElementById('resultat').scrollIntoView({ behavior: 'smooth' });

        // Firebase stats
        if (typeof window.envoyerStatsFirebase === "function") {
            window.envoyerStatsFirebase(slotsRemplis.map(j => j.nom));
        }
    }).catch(err => {
        console.error("Erreur html2canvas : ", err);
        alert("Erreur lors de la création de l'image.");
        zone.style.display = 'none';
    });
}

function telechargerImage() {
    const canvas = document.querySelector('#image-finale canvas');
    if (!canvas) return alert("Image non trouvée.");
    const link = document.createElement('a');
    link.download = 'MonOnzeDZ_2026.png';
    link.href = canvas.toDataURL("image/png");
    link.click();
}