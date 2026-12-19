# Angel Music Player

Un lecteur de musique mobile immersif et personnalisable, construit avec React Native et TypeScript.

## Vision du produit

Angel Music Player est un lecteur de musique mobile dédié à la bibliothèque audio personnelle de l'utilisateur. Il ne s'agit pas d'une plateforme de streaming : l'application lit les fichiers présents sur l'appareil, fonctionne hors ligne et conserve l'expérience musicale en priorité localement.

### Principes UX

1. **Immédiateté** — lancer une chanson en deux gestes maximum
2. **Immersion** — le lecteur Now Playing est le cœur émotionnel de l'application
3. **Clarté** — chaque écran possède une action principale identifiable
4. **Local-first** — l'absence de réseau ne doit pas dégrader les fonctions essentielles
5. **Personnalisation discrète** — les réglages enrichissent l'expérience sans la complexifier
6. **Respect de la vie privée** — aucun fichier audio ni historique d'écoute ne quitte l'appareil
7. **Accessibilité par défaut** — l'application doit rester utilisable avec une vision réduite, un lecteur d'écran ou des animations désactivées

### Différenciation de marque

- **Angel Atmosphere** : arrière-plan animé et couleurs douces dérivés de la pochette de l'album
- **Music Memories** : souvenirs privés associés à une chanson (humeur, note, lieu, moment)
- **Angel Sessions** : sessions d'écoute locales basées sur une durée et une intention

## Fonctionnalités

### Écrans principaux

1. **Onboarding** — Présentation des fonctionnalités clés de l'application
2. **Bibliothèque** — Parcourir les morceaux, albums, artistes et playlists
3. **Sessions** — Créer des sessions d'écoute guidées (concentration, détente, motivation, redécouverte)
4. **Souvenirs** — Retrouver les notes et moments associés aux morceaux
5. **Favoris** — Accéder aux morceaux favoris et playlists favorites
6. **Réglages** — Compte, apparence, audio, stockage et confidentialité
7. **Now Playing** — Lecteur immersif avec contrôles complets

### Fonctionnalités déjà opérationnelles

- Import de plusieurs fichiers audio depuis le sélecteur de documents système
- Copie des fichiers importés dans le stockage privé de l'application
- Lecture locale, pause, précédent/suivant et navigation dans le morceau
- Commandes de lecture en arrière-plan et informations de verrouillage configurées
- Bibliothèque et favoris persistés dans SQLite
- Playlists locales avec morceaux ordonnés et ajoutés depuis la bibliothèque
- Historique local des lectures et classement des morceaux les plus écoutés
- Sessions d'écoute avec intention, durée, sélection mélangée et reprise après redémarrage
- Souvenirs privés liés à un morceau, avec note et humeur, persistés localement
- Suppression d'un morceau et de son fichier local
- Extraction des tags audio (titre, artiste, album) et sauvegarde des pochettes intégrées
- Thème clair inspiré des interfaces Apple, avec thème sombre disponible

Les tags intégrés sont utilisés en priorité ; le nom du fichier sert de solution de repli lorsque le morceau ne contient pas de titre ou d'artiste. Les pochettes intégrées reconnues sont copiées dans le stockage privé de l'application.

### Vérifier import et lecture audio

Sur un appareil ou émulateur avec une build Expo compatible :

1. Importer un fichier audio pris en charge depuis l'écran Bibliothèque.
2. Lancer le morceau, vérifier pause/reprise, déplacement dans la piste et précédent/suivant.
3. Fermer puis rouvrir l'app : la bibliothèque doit rester présente.
4. Essayer un fichier non pris en charge et vérifier le message explicite.

Les erreurs natives Audio sont affichées dans le lecteur et consignées en développement avec le préfixe `[AngelMusicPlayer]`. Sur Android, filtrer les logs Metro/React Native sur ce préfixe ; sur iOS, consulter les logs du processus dans Xcode. Le mode arrière-plan doit être vérifié dans une build native générée après configuration `expo-audio` ; l'export JS ne valide pas les commandes écran verrouillé.

### Authentification Firebase (Google et GitHub)

Firebase Authentication gère uniquement la connexion et les comptes utilisateur. Le premier accès réussi avec Google ou GitHub crée le compte Firebase. La bibliothèque audio, les favoris, les playlists, l'historique d'écoute, les sessions et les souvenirs restent locaux dans SQLite et le stockage privé de l'application ; aucun service Firestore n'est utilisé.

Google et GitHub sont des comptes distincts et ne sont jamais liés par l'application. Si Firebase signale `auth/account-exists-with-different-credential` parce que les deux fournisseurs renvoient la même adresse, ouvre Firebase Console > **Authentication > Settings** et autorise plusieurs comptes par adresse e-mail, ou utilise une adresse différente pour chaque fournisseur.

Le schéma SQLite comporte six tables applicatives : `songs`, `app_state`, `memories`, `playlists`, `playlist_songs` et `playback_history`. Le classement des morceaux les plus écoutés est calculé à partir de `playback_history`, sans stocker de compteurs redondants.

Les applications Android et iOS utilisent l'identifiant `com.angelmusicplayer.app`. Les fichiers `google-services.json` et `GoogleService-Info.plist` doivent rester à la racine du projet et correspondre à ces applications Firebase. Le client secret GitHub doit être renseigné uniquement dans Firebase Authentication, jamais dans l'application ou le dépôt.

Sur le Web, Google et GitHub utilisent le SDK Firebase JavaScript et une fenêtre OAuth du navigateur. Enregistre une application Web dans le même projet Firebase et copie les valeurs de sa configuration dans un fichier `.env.local` à la racine, en utilisant les clés de `.env.example`. Ces variables `EXPO_PUBLIC_` sont intégrées au bundle navigateur et ne doivent contenir aucun secret. Vérifie également que `localhost` figure dans **Authentication → Settings → Authorized domains**. Le secret GitHub reste uniquement dans Firebase Authentication.

Lance `npm run web` pour tester les connexions OAuth dans un navigateur. Expo Go ne contient pas les modules Firebase/Google natifs; les tests natifs iOS/Android nécessitent une build de développement. Après une modification des modules ou de la configuration native, reconstruire cette build avant les tests. En cas d'erreur Android `auth/invalid-cert-hash`, enregistrer dans Firebase Console > Paramètres du projet > application Android la SHA-1 du certificat qui a signé cette APK (debug, distribution interne ou production), télécharger à nouveau `google-services.json` et reconstruire. Le fichier `google-services.json` présent dans ce dépôt ne contient actuellement aucun client OAuth Android; cela indique que l'empreinte SHA-1 de l'application Android n'a pas encore été enregistrée dans Firebase. Pour une APK publiée sur Play Store, utiliser l'empreinte du certificat de signature de l'application Play, pas celle du certificat d'envoi. Les commandes Gradle ou Xcode suggérées directement par Firebase ne sont pas à appliquer manuellement : Expo Config Plugins configure les projets natifs générés.

### Design System

L'application utilise un design system complet avec :

- **Couleurs** : Thème clair inspiré d'iOS par défaut, thème sombre disponible
- **Typographie** : Polices système (SF Pro sur iOS, Roboto sur Android)
- **Espacements** : Grille de 4px
- **Rayons** : De 6px à 999px pour différents éléments
- **Motion** : Animations fluides avec possibilité de réduction

## Structure du projet

```
src/
├── design-system/
│   ├── theme/          # Design tokens (couleurs, typographie, espacements, etc.)
│   ├── theme.ts        # Thèmes sombre et clair
│   └── ThemeProvider.tsx # Contexte de thème
├── components/         # Composants UI réutilisables
│   ├── AngelButton.tsx
│   ├── IconButton.tsx
│   ├── SongRow.tsx
│   ├── AlbumCard.tsx
│   ├── ProgressBar.tsx
│   ├── EmptyState.tsx
│   ├── MiniPlayer.tsx
│   ├── BottomSheet.tsx
│   └── Chip.tsx
├── features/           # Fonctionnalités par domaine
│   ├── onboarding/
│   ├── library/
│   ├── sessions/
│   ├── memories/
│   ├── favorites/
│   ├── settings/
│   └── player/
├── navigation/         # Configuration de navigation
│   ├── types.ts
│   ├── RootNavigator.tsx
│   ├── MainNavigator.tsx
│   ├── LibraryNavigator.tsx
│   ├── SessionsNavigator.tsx
│   ├── MemoriesNavigator.tsx
│   ├── FavoritesNavigator.tsx
│   └── SettingsNavigator.tsx
├── state/              # Gestion d'état global
└── database/           # Couche de données locale
```

## Technologies

- **React Native** avec TypeScript
- **Expo** pour le développement
- **React Navigation** pour la navigation
- **React Native Safe Area Context** pour la gestion des zones sûres

## Installation

```bash
npm install
```

## Démarrage

```bash
npm start
```

Pour iOS :
```bash
npm run ios
```

Pour Android :
```bash
npm run android
```

Pour le web :
```bash
npm run web
```

## Spécifications

Pour plus de détails sur les spécifications UI/UX et le design system, consultez le document PDF fourni : `Angel_Music_Player_Specifications_UI_UX_Design_System.pdf`

## Prochaines étapes

- [x] Implémenter la gestion d'état globale (Context API)
- [x] Créer la base de données locale (SQLite)
- [x] Implémenter l'import de fichiers audio
- [x] Ajouter le lecteur audio réel (expo-audio)
- [x] Ajouter des icônes vectorielles à la place des symboles musicaux
- [x] Implémenter des sessions d'écoute chronométrées
- [x] Ajouter les playlists locales et l'historique d'écoute
- [x] Enregistrer des souvenirs associés aux morceaux
- [x] Intégrer Firebase Authentication avec Google et GitHub (natif et Web)
- [ ] Générer une build de développement et valider les flux OAuth, dont le SHA-1 Android
- [ ] Implémenter Angel Atmosphere (arrière-plan animé)
- [ ] Implémenter les tests UI/UX
- [ ] Optimiser les performances pour les grandes bibliothèques

## Licence

Ce projet est basé sur les spécifications fournies dans le document PDF.
