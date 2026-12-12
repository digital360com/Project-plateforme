# SCIENCE BOOST - Partie 3

## Lancer (Python 3.10+, Node 20+)
    cd backend
    python -m venv .venv
    source .venv/bin/activate      # Windows : .venv\Scripts\activate
    pip install -r requirements.txt
    python -m pytest
    uvicorn app.main:app --reload

Dans un second terminal :

    cd frontend
    npm install
    npm run dev                    # http://localhost:5173

## Architecture cible
    React + TypeScript -> API REST FastAPI -> moteurs (diagnostic, lacunes, remédiation)
                                           -> PostgreSQL (SQLAlchemy)
                                           -> ScienceBot (API IA, clé côté serveur)

    backend/app/   main.py, engine.py, data.py  [P1]
                   db.py, models.py, auth.py    [P2]
                   sciencebot.py                [P3]
    backend/tests/                              [P1+]
    frontend/src/  App.tsx, Graph.tsx, api.ts   [P1]
                   pages/ (accueil, élève, enseignant)  [P2]
                   accessibility/, chat/        [P3]
                   labs/ (maths, physique, SVT), catalogue/  [P4]

## Plan
1. Diagnostic, Knowledge Gap Detector, remédiation (cette partie).
2. Base de données, rôles, accueil, tableaux de bord élève et enseignant.
3. ScienceBot et profil d'accessibilité complet, studio de transformation.
4. Laboratoires, catalogue et administration des contenus, déploiement.

## Comptes de démonstration (fictifs)
yassine 1111, salma 2222, amine 3333, prof 9999

## Démonstration
1. Yassine : connexion, diagnostic (se tromper sur les fractions et la proportionnalité), parcours niveaux 1 à 3, tableau de bord.
2. Enseignante : Ma classe, lacunes collectives, créer un groupe.
3. Pour repartir de zéro : arrêter le serveur et supprimer backend/scienceboost.db.

## Limites actuelles
Authentification de démonstration (codes courts non hachés, pas de limitation d'essais) : ne pas mettre en ligne avec de vrais élèves.
Base SQLite ; PostgreSQL via DATABASE_URL demande un pilote et n'est pas testé.
Le fichier .env n'est pas chargé automatiquement : exporter les variables dans le terminal.
IA connectée non testée (voir ci-dessous). Studio : pas de support visuel généré, quiz en texte seulement avec IA. Dictée selon le navigateur (le son peut être traité par son éditeur). Temps d'apprentissage et gestion des classes non développés.
Une reconnexion est nécessaire après un rechargement.

## ScienceBot connecté (API Anthropic)
Avant de lancer uvicorn, dans le même terminal :

    export LLM_API_KEY="votre-clé"            # PowerShell : $env:LLM_API_KEY="votre-clé"

L'usage de l'API est payant. Avant tout usage avec de vrais mineurs : vérifier les conditions du fournisseur,
obtenir le consentement requis et respecter la loi 09-08.

## Partie 4 : laboratoires et catalogue
Trois laboratoires (fractions, loi d'Ohm, chaîne alimentaire). Catalogue : importer catalogue_modele.csv
avec le compte enseignant, puis valider chaque ligne. La validation revient à l'enseignant (pas de rôle administrateur).

## Démonstration sans Internet (un seul terminal)
    cd frontend && npm run build
    cd ../backend && uvicorn app.main:app      # http://localhost:8000
Une fois les dépendances installées, seule l'IA connectée demande Internet.

## Déploiement (Docker)
    docker build -t science-boost .
    docker run -p 8000:8000 -e APP_SECRET=... -e DEMO_PASSWORD=... science-boost
Sur un hébergeur acceptant un Dockerfile : définir APP_SECRET et DEMO_PASSWORD (long), activer HTTPS.
La base SQLite disparaît au redéploiement sans disque persistant. Démonstration avec données fictives uniquement.
Ne pas ajouter LLM_API_KEY à une version publique sans plafond de dépenses chez le fournisseur.
