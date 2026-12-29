# Site vitrine C.A.T — Commerce Aliment Tangara

Site **one-page** (HTML, CSS et JavaScript uniquement, sans framework) pour **C.A.T (Commerce Aliment Tangaraka)** : alimentation animale, produits vétérinaires, compléments minéraux, équipements d'élevage et accompagnement des éleveurs à Bamako (Mali).

## Ouvrir le site

- **Le plus simple :** double-cliquez sur `index.html` (ou glissez-le dans votre navigateur). Le site fonctionne aussi en ouverture directe (`file://`).
- **Avec un petit serveur local (recommandé pour tester) :**
  ```powershell
  cd C:\Site-CAT
  python -m http.server 8000
  ```
  puis ouvrez <http://localhost:8000>.
- Pour la mise en ligne : envoyez `index.html`, les dossiers `css/`, `js/` et `assets/` sur n'importe quel hébergement statique. Le dossier `les images pour le site/` (sources originales) n'est pas nécessaire en ligne.

## Structure

```
Site-CAT/
├─ index.html              Page unique (contenu en français)
├─ css/style.css           Styles, animations, responsive (mobile / tablette / ordinateur)
├─ js/main.js              Interactions (menu, recherche, diaporama, vidéos, galerie, formulaire)
├─ assets/
│  ├─ images/             Images optimisées (logo, favicon, hero, produits, services, magasins, galerie, témoignages)
│  └─ videos/             Vidéos (conseil.mp4, actualite.mp4, temoignage.mp4)
├─ les images pour le site/  Sources originales fournies (non utilisées directement par le site)
└─ README.md
```

## Fonctionnalités

- **En-tête collant** : logo, lien « Accueil », bouton menu (burger) et accès WhatsApp. Le menu latéral s'ouvre dans l'ordre demandé : À propos, Nos produits, Nos services, Nos points de ventes, Conseils et actualités, Galerie, Contact.
- **Hero** : image de ferme, titre, texte de présentation, boutons « Découvrez nos produits » et « Contactez-nous » (`tel:`), barre de recherche.
- **Recherche instantanée** : insensible aux accents et à la casse (ex. « veterinaire » trouve « vétérinaire »), navigation au clavier (flèches, Entrée, Échap), défilement et mise en surbrillance de l'élément trouvé (produits, services, points de vente, sections).
- **Bandeau de chiffres** : compteur animé sur « 5 points de ventes », horaires.
- **À propos** : présentation + bouton « En savoir plus... », avec un **diaporama des produits** (7 visuels, lecture automatique, flèches, pastilles, balayage tactile, pause au survol).
- **Nos produits** : 4 catégories + 7 fiches produits (photos et descriptions, sans prix).
- **Nos services** : 6 cartes ; le bouton « Contactez-nous » pré-remplit le message du formulaire.
- **Nos points de ventes** : 5 magasins (Niamana, Faladjè, Sabalibougou-Courani, Missabougou, Yirimadjo) avec adresse cliquable vers Google Maps, téléphone, WhatsApp et horaires.
- **Conseils et actualités**, **Témoignages** (2 photos + 1 vidéo), **Galerie** (5 images + « Voir toute la galerie » pour afficher les 10, avec lightbox clavier/souris/tactile).
- **Contact** : cartes téléphone / WhatsApp / réseaux sociaux, formulaire validé (nom, e-mail ou téléphone, message).
- **Animations** : apparitions au défilement, survols, compteurs, diaporama, lightbox ; respect de `prefers-reduced-motion`.

### Formulaire de contact

Sans serveur d'envoi d'e-mails, le formulaire est **fonctionnel côté navigateur** :

1. Il vérifie le nom, le contact (e-mail **ou** numéro de téléphone) et le message, avec messages d'erreur en français.
2. À la soumission valide, il ouvre WhatsApp avec le message pré-rempli vers le **70 09 53 53** et affiche aussi deux liens : « Envoyer sur WhatsApp » et « Envoyer par e-mail » (vers `catcommunity9443@gmail.com`).

Pour brancher un vrai envoi serveur plus tard (Formspree, EmailJS, script PHP…), il suffit de modifier le gestionnaire `submit` de `#contact-form` dans `js/main.js`.

## À personnaliser (informations à confirmer)

Ces éléments sont des **espaces réservés** repris de la maquette ou à confirmer par C.A.T :

| Élément | Valeur actuelle | Où modifier |
|---|---|---|
| E-mail | `catcommunity9443@gmail.com` (provisoire) | `index.html` (footer) et `CONTACT_EMAIL` dans `js/main.js` |
| Facebook | `https://www.facebook.com/share/1AQDLGYbHY/?mibextid=wwXIfr` | `index.html` (section Contact + footer) |
| TikTok | `https://www.tiktok.com/@tangaracat?_r=1&_t=ZS-9CPkeI0Uu1J` | `index.html` (section Contact + footer) |
| Liens Google Maps | recherche par nom de quartier + « Bamako, Mali » | `index.html` (section Nos points de ventes) |
| Numéro WhatsApp | 70 09 53 53 (`https://wa.me/22370095353`) | `WHATSAPP_NUMBER` dans `js/main.js` et liens `wa.me` dans `index.html` |

Autres numéros affichés : 70 09 53 53 et 70 11 53 53.

## Détails techniques

- **Polices** : Poppins (titres) et Inter (texte) via Google Fonts, avec polices de secours système si hors ligne.
- **Couleurs** : blanc `#FFFFFF`, orange `#FF5722`, jaune `#FFFE00`, noir `#000000` (+ teintes dérivées dans `:root` en tête de `css/style.css`).
- **Icônes** : sprite SVG intégré dans `index.html` (aucune bibliothèque externe).
- **Accessibilité** : lien d'évitement, contrastes, focus visibles, `aria-*` sur le menu, la recherche, la lightbox et le formulaire, piège de focus dans le menu et la lightbox, fermeture par Échap.
- **Compatibilité** : navigateurs récents (Chrome, Edge, Firefox, Safari, mobile Android/iOS).
