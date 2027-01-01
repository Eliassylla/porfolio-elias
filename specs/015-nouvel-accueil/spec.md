# Spec : nouvel accueil

Chantier : https://github.com/Eliassylla/porfolio-elias/issues/15 · Date : 2026-12-28
Intention : `intent.md`
Statut : acceptée le 2026-12-29, modifiée le même jour après l'aperçu (décisions 4 à 7)

## Ce qui sera vrai à la fin

Le visiteur voit, dans cet ordre, et rien d'autre :

1. **L'introduction**, qui se joue seule en 3 secondes. La page arrive en gris. Trois curseurs (Automatisations, Applications, Vidéos) tracent le titre, le texte et le bouton, puis partent.
2. **Les deux phrases** : « Moins de tâches répétitives. » puis « Plus de temps pour vos clients. », écrites et effacées par un rond bleu qui devient leur point final.
   Puis **la transition** : l'écran reste fixe, des carrés tombent du haut, « Services » est déjà derrière en grand, et la caméra recule : le titre se pose, puis « Automatisation » et sa phrase, puis la carte, en squelette. Services est en sombre, comme le bas de page.
3. **Automatisation** : la carte attend en squelette d'être entière à l'écran ; la liste apparaît, le curseur active « Relancer les factures », puis Google Sheets, Gmail et Slack se valident.
4. **Application sur mesure** : le tableur devient une application, puis un clic note la relance.
5. **Vidéo de lancement** : la vidéo de lancement d'Elias en entier (18 secondes, sans son), avec un bouton pause. Voir `specs/018-video-de-lancement/spec.md`.
6. **Le bas de page**, réduit à « © 2026 Elias Sylla ».

La barre reste en haut, sur ordinateur comme sur téléphone. La photo ouvre la carte de présentation. « Réserver un appel » ouvre la réservation actuelle.

Visuels de référence, dans `images/` : l'introduction (`suite-intro-titre-*`, avec les mots de `trois-services-telephone`), les deux phrases (`phrases-en-boucle`), la transition (`transition-services-telephone`), les services (`trois-services-*`, `application-tableur-animation`) et la présentation (`trois-services-telephone`, `profil-carte-flottante-ordinateur`).

![Le nouvel accueil sur téléphone](images/trois-services-telephone.jpg)

## Règles appliquées

- Contenu en français, « vous », sans « je ». Rien d'inventé.
- Chaque animation de service se joue quand sa carte est entière à l'écran, puis enchaîne ses exemples (décision 9). La vidéo tourne en boucle.
- Avec la réduction des animations activée, chaque scène montre directement la dernière image de son premier exemple, et la vidéo une image fixe, sans démarrer seule.
- La police Inter, celle des images validées, est servie par le site lui-même.

## Décisions d'Elias (2026-12-29)

1. **Projets** : « Projets » dans la barre et « Voir les projets » dans la carte sont cachés jusqu'à ce que la page existe.
2. **Thème sombre** : le site reste en clair et le bouton du thème est caché, parce que le sombre n'a pas été dessiné.
3. **Google et partage** : les textes reprennent les mots de l'introduction, sans agents IA, et l'image de partage montre la nouvelle introduction.

## Décisions d'Elias après l'aperçu (2026-12-29)

4. **La phrase se rejoue** : sur téléphone, la seconde s'efface et la première revient, en boucle. Un toucher met en pause, comme le demandent les règles d'accessibilité (WCAG 2.2.2). Sur ordinateur, c'est toujours le scroll qui écrit, dans les deux sens.
5. **Transition en carrés vers Services** : celle de l'étape 4 de sa vidéo ChatGPT, dans les bleus du site. C'est le scroll qui la fait avancer, dans les deux sens : rien ne part tout seul (demande d'Elias après essai sur son iPhone). La page est retenue pendant ce temps, sur téléphone aussi : cela remplace le scroll toujours libre choisi le 28.
6. **Services en sombre** : le reste du site reste en clair.
7. **Barre en haut sur téléphone** : comme la plupart des sites, et parce qu'elle couvrait le titre « Services ». Sur ordinateur, une ombre légère la détache des cartes blanches (choix d'Elias, 29 déc.). À droite, sa photo seule sur tous les écrans, sans « À propos » (demande d'Elias, 29 déc.).
8. **Ordre d'arrivée dans Services** : « Services », puis Automatisation et sa phrase, puis la carte. Elle reste en squelette jusqu'à être entière dans l'écran, et se joue seulement là. La carte Application attend aussi d'être entière.
9. **Les cartes ne s'arrêtent jamais** : après son résultat, chaque carte enchaîne un autre exemple, sur le même schéma. Automatisation : relancer les factures, accueillir un client, envoyer les reçus. Application : un tableur (clients), des post-it (devis), des messages (rendez-vous). Hors de l'écran, elles attendent ; un toucher les met en pause (WCAG 2.2.2).
10. **Chaque carte reste un seul rectangle** (choix d'Elias, version A) : dans Automatisation, le nom de la ligne activée devient le titre et ses logos descendent prendre leur place, reliés par un trait ; ils rentrent ensuite dans la ligne, qui se coche, et le curseur passe à la suivante. Dans Application, le tableur ressemble à un vrai (lettres, en-tête, lignes numérotées) et chaque ligne devient une fiche sur place.
11. **Le fond de l'introduction est l'image d'Elias** (un bureau vide au lever du jour, 29 déc.) : le texte se tient dans le ciel, le bureau reste visible dessous. Le bleu du ciel est prolongé pour que le texte blanc reste lisible. Sur téléphone, la même image est recadrée autour du bureau.
12. **L'outil de départ change** (testé puis gardé par Elias, 29 déc.) : après le tableur, cinq post-it deviennent un suivi de devis en trois colonnes (À envoyer, Envoyé, Signé), et le curseur glisse un devis dans « Signé » ; puis cinq messages de clients deviennent une semaine de rendez-vous, un par jour (contenu A choisi par Elias), et un clic donne son heure au client oublié. Le clic final ne tombe plus toujours sur la même ligne.
13. **D'un exemple à l'autre, tout sort et tout entre** (demandé par Elias, « comme dans les vidéos AE », puis étendu à Automatisation, 29 déc.) : les éléments sortent par le haut l'un après l'autre et les nouveaux montent du bas. Dans Automatisation, c'est la liste entière, une fois ses trois lignes cochées. Le squelette ne sert plus qu'à la première attente et aux étapes en cours d'Automatisation.

![Automatisation, un seul rectangle](images/automatisation-un-rectangle.jpg)
![Le tableur devient l'application](images/application-tableur-animation.jpg)

![La transition](images/transition-services-telephone.jpg)

## Points signalés

- La vidéo est carrée : sur ordinateur, elle est coupée en haut et en bas, en attendant une version large.
- La barre se construit d'après son image, qui n'avait pas encore été validée à part.
- Prévu avec un seul exemple par service, puis étendu à trois par Elias après l'aperçu.

## Scénarios

1. **L'introduction se joue**
   Étant donné un visiteur qui ouvre l'accueil
   Quand la page s'affiche
   Alors les trois curseurs construisent la page, et tout est lisible au bout de 3 secondes.
2. **Rien d'ancien ne reste**
   Étant donné l'accueil ouvert
   Quand le visiteur descend jusqu'en bas
   Alors il voit l'introduction, les deux phrases, trois services et le bas de page, sans autre section, sans animation Notes et sans les mots « agent IA ».
3. **Les phrases sur place**
   Étant donné un visiteur sur téléphone ou sur ordinateur
   Quand il arrive aux deux phrases et continue de descendre
   Alors elles restent en place le temps de la transition, puis la page repart.
4. **Services arrive sur place**
   Étant donné les phrases à l'écran
   Quand la transition se termine
   Alors le titre « Services » et la première carte sont à leur place, et remonter rend les phrases.
5. **Un service se joue à son arrivée**
   Étant donné une carte de service hors de l'écran
   Quand elle est entière à l'écran
   Alors son animation démarre, jamais avant, arrive à l'image validée, puis enchaîne un autre exemple.
6. **La vidéo se met en pause**
   Étant donné la vidéo en lecture
   Quand le visiteur appuie sur pause
   Alors elle s'arrête, et le même bouton la relance.
7. **La présentation s'ouvre et se ferme**
   Étant donné l'accueil
   Quand le visiteur appuie sur la photo, puis ferme la carte au bouton, au clavier ou en touchant à côté
   Alors la carte s'ouvre, puis se ferme, et il retrouve sa place dans la page.
8. **La réservation marche partout**
   Étant donné l'introduction ou la carte de présentation
   Quand le visiteur appuie sur « Réserver un appel »
   Alors la réservation actuelle s'ouvre, avec les mêmes étapes qu'aujourd'hui.
9. **Moins d'animations**
   Étant donné un visiteur qui a réduit les animations sur son appareil
   Quand il ouvre et parcourt l'accueil
   Alors tout est lisible tout de suite, sans mouvement.
10. **Tous les écrans**
    Étant donné un téléphone, une tablette ou un ordinateur
    Quand le visiteur parcourt l'accueil
    Alors rien ne déborde, ne se chevauche ni n'est caché par la barre.

## Hors de ce chantier

Page Projets, Tâches répétitives, Méthode, chat de réservation, mentions légales, démo de vidéo de lancement, suppression du code des anciennes sections.
