# Exercice 3 — Introduction à Docker

**Durée :** 45 minutes · **Organisation :** en binômes · **Travail :** sans coder ni installer Docker

L’objectif est de :

- distinguer une image, un conteneur et une machine virtuelle ;
- expliquer le rôle d’un Dockerfile et les principales commandes Docker ;
- distinguer le port de l’hôte du port du conteneur ;
- identifier les données à conserver dans un volume ;
- lire une configuration Docker Compose et expliquer les échanges entre services.

## Contexte

L’équipe du Foodtruck veut exécuter ses API avec les mêmes versions de Node.js et des dépendances sur les postes de développement. Elle souhaite ensuite lancer les services Pizzas et Ingrédients ensemble.

Cet exercice prépare le laboratoire Docker. Les fichiers ci-dessous constituent un **exemple pédagogique indépendant du code des laboratoires**. Vous devez les analyser, sans les exécuter. La présentation et la fiche de théorie sont accessibles depuis le [README](../README.md).

Pour tout l’exercice :

- Docker exécute des **conteneurs Linux**, avec un moteur local ;
- chaque API possède `package.json`, `package-lock.json` et un dossier `src/` contenant `index.js` ; ses dépendances nécessaires à l’exécution sont déclarées dans `dependencies` ;
- chaque API écoute en HTTP sur `0.0.0.0:3000` dans son conteneur ;
- l’API Pizzas lit `INGREDIENTS_URL` pour joindre l’API Ingrédients ;
- l’API Ingrédients lit `DATA_DIR` et enregistre ses données dans ce dossier ; elle sait démarrer avec un dossier vide ;
- aucun dossier du code source n’est partagé avec les conteneurs par un bind mount.

## 1. Identifier les composants — 10 minutes

### 1.1. Associer un terme à son rôle

Utilisez une fois chaque terme : **image**, **conteneur**, **Dockerfile**, **registre d’images**, **Docker Compose**.

| N° | Description | Terme |
| --- | --- | --- |
| 1 | Fichier contenant les instructions pour construire le paquet de l’API. |Dockerfile |
| 2 | Paquet construit contenant le code, Node.js et les dépendances de l’API. | image|
| 3 | Instance créée à partir de ce paquet, que l’on peut démarrer et arrêter. |conteneur |
| 4 | Service permettant de stocker et de distribuer ces paquets, comme Docker Hub. | registre d'image|
| 5 | Outil permettant de décrire et de lancer plusieurs services depuis un fichier YAML. |Docker Compose |

### 1.2. Conteneur ou machine virtuelle ?

1. Quelle différence concernant le noyau du système d’exploitation explique qu’un conteneur soit généralement plus léger qu’une machine virtuelle ?
Un conteneur ne contient que les éléments nécessaire au fonctionnement de l'application qu'il contienne.
2. Pourquoi Docker Desktop peut-il utiliser une machine virtuelle Linux sur un poste Windows ou macOS ?
Parce que il utilise WSL
3. L’équipe place une API monolithique dans un conteneur puis lance trois copies de ce conteneur. A-t-elle créé des microservices ? Justifiez.
Non, car 3 apis monolithique restent monolithiques. 

**Réponses :**

_À compléter._

## 2. Construire une image et lancer un conteneur — 10 minutes

Le dossier `pizzas/` contient ce `Dockerfile` :

```dockerfile
FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src/ ./src/
EXPOSE 3000
CMD ["node", "src/index.js"]
```

Depuis le dossier `pizzas/`, on exécute :

```sh
docker build -t foodtruck-pizzas:1.0 .
docker run -d --name pizzas -p 127.0.0.1:8080:3000 foodtruck-pizzas:1.0
```

1. À quoi servent `FROM`, `WORKDIR` et les deux instructions `COPY` ?
2. Quelle différence y a-t-il entre le moment où `RUN npm ci --omit=dev` s’exécute et celui où `CMD` est utilisé ?
3. Dans la commande `build`, identifiez le nom et le tag de l’image. Que représente le point final ?
4. Dans la commande `run`, identifiez le nom du conteneur, le rôle de `-d`, le port de l’hôte et celui du conteneur. Quelle URL faut-il ouvrir depuis le navigateur du poste ?
5. `EXPOSE 3000` suffirait-il à rendre l’API accessible depuis le navigateur si on retirait `-p` ?
6. Après une modification de `src/index.js` sur le poste, suffit-il de lancer `docker restart pizzas` pour utiliser ce nouveau code ? Quelles opérations sont nécessaires ?

**Réponses :**

1. From: D'où vient l'image. WORKDIR: Dossier de travail, COPY : Copie les dossier ciblé.
2. Le Run se lance à la construciton de l'image et le cmd se lance à chaque execution du conteneur.
3. nom: foodtruck-pizzas, tag : 1.0. Le point final représente la racine du dossier dans lequel on se trouve. 
4. nom: pizzas, port du conteneur: 8080, port de l'hote: 3000, le role de -d -> en arrière plan. localhost:8080
5. Non cela ne suffit pas. Il faut ouvrir un port sur la machine. 
6. Non il faut recompiler le build. docker compose down, docker rm, docker compose up

## 3. Relier les services et conserver les données — 15 minutes

On utilise maintenant ce fichier `compose.yaml`, placé à côté des dossiers `pizzas/` et `ingredients/`. Le dossier `ingredients/` possède un Dockerfile construit sur le même modèle que celui de la partie 2.

```yaml
services:
  pizzas:
    build: ./pizzas
    ports:
      - "127.0.0.1:8080:3000"
    environment:
      INGREDIENTS_URL: http://ingredients:3000
  ingredients:
    build: ./ingredients
    environment:
      DATA_DIR: /app/data
    volumes:
      - ingredients-data:/app/data

volumes:
  ingredients-data:
```

Pour cette partie, le conteneur `pizzas` de la partie 2 a été arrêté et supprimé. Le port 8080 est libre. Les commandes sont exécutées dans le dossier contenant `compose.yaml`, en conservant le même nom de projet Compose.

### 3.1. Comprendre les adresses

1. Combien de services sont déclarés ? Quel est le rôle de `build` ? 2, de renseigner la racine du dossier contenant le dockerfile
2. Complétez le tableau en utilisant les ports du fichier :

| Origine de la demande | Destination | Adresse à utiliser |
| --- | --- | --- |
| Navigateur du poste | API Pizzas | localhost:8080|
| Conteneur du service `pizzas` | API Ingrédients |ingredients:3000 |

3. Pourquoi `http://localhost:3000` serait-il une mauvaise valeur pour `INGREDIENTS_URL` ? Résolution DNS
4. Faut-il publier le port du service `ingredients` sur le poste pour que le service `pizzas` puisse le joindre ? Non Car c'est un lien interne entre les conteneurs
5. Dessinez le parcours d’une demande de consultation des pizzas qui nécessite les ingrédients. Indiquez le navigateur, les deux services, les ports et le réseau Compose. Un schéma Mermaid ou un bloc de texte suffit.

```mermaid
flowchart TD
    A["Navigateur<br/>http://localhost:8080"]
    B["Hôte Docker<br/>Port 8080"]
    
    subgraph NETWORK["Réseau Docker Compose"]
        C["Service pizzas<br/>Conteneur : port 3000"]
        D["Service ingredients<br/>Conteneur : port 3000"]
    end

    E[("Volume Docker<br/>ingredients-data<br/>/app/data")]

    A -->|"Requête HTTP"| B
    B -->|"Redirection 8080 → 3000"| C
    C -->|"Requête HTTP<br/>http://ingredients:3000"| D
    D <-->|"Lecture / écriture"| E
    D -->|"Retour des ingrédients"| C
    C -->|"Réponse avec les pizzas"| A
```


### 3.2. Prévoir la durée de vie des données

Les ingrédients sont écrits dans `/app/data/ingredients.json`. On crée également un fichier temporaire `/tmp/diagnostic.txt` dans le conteneur Ingrédients. Ce dernier chemin n’est pas monté dans un volume.

Indiquez si chaque fichier est conservé. Justifiez en une phrase par ligne.

| Opération | `ingredients.json` conservé ? | `diagnostic.txt` conservé ? | Justification |
| --- | --- | --- | --- |
| Arrêter puis redémarrer le même conteneur Ingrédients. |Conservé |Non-Conservé | son volume est précisé|
| Exécuter `docker compose down`, puis `docker compose up -d`, sans reconstruire les images. | Conservé|Non-Conservé | Même réponse|
| Exécuter `docker compose down -v`, puis `docker compose up -d`, sans sauvegarde ni restauration. |Non-Convservé |Non-Conservé |-v supprime les volumes |

### 3.3. Vérifier le démarrage

Après `docker compose up -d --build`, une demande échoue. Le service Ingrédients a démarré, mais son initialisation n’est pas encore terminée.

1. Quelle commande permet de consulter les journaux des deux services ? 
2. Le statut « en cours d’exécution » garantit-il qu’une API est prête à répondre ? Proposez un moyen de vérifier son fonctionnement.

**Réponses et schéma :**
1. Docker compose logs *Nom du service*
2. Non, Health check?
## 4. Vrai ou faux — 10 minutes

Indiquez **Vrai** ou **Faux**. Corrigez chaque proposition fausse.

| N° | Proposition | Vrai ou faux ? | Correction si faux |
| --- | --- | --- | --- |
| 1 | Une image peut servir à créer plusieurs conteneurs. |Vrai | |
| 2 | Arrêter un conteneur supprime automatiquement sa couche de fichiers modifiable. | Vrai| |
| 3 | Deux conteneurs peuvent écouter chacun sur le port 3000, tout en publiant des ports différents sur le même poste. |Vrai | |
| 4 | Le tag `latest` désigne toujours la version la plus récente d’une image. |Vrai | |
| 5 | Un volume remplace une sauvegarde des données. | Faux|C'est les données persistantes d'une application et non une sauvegarde complète de cette dernière |
| 6 | Docker Compose transforme automatiquement une application en système tolérant aux pannes et réparti sur plusieurs machines. |Faux | C'est pas de la magie frèrot|

## Livrable

Placez vos réponses dans `exercice/exercice-3.md` à la racine de votre dépôt, avec le schéma de la partie 3.

## Ressources

- [Docker — Conteneurs et images](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/)
- [Docker — Référence Dockerfile](https://docs.docker.com/reference/dockerfile/)
- [Docker — Publication des ports](https://docs.docker.com/engine/network/port-publishing/)
- [Docker — Réseau avec Compose](https://docs.docker.com/compose/how-tos/networking/)
- [Docker — Volumes](https://docs.docker.com/engine/storage/volumes/)
- [Docker — Ordre de démarrage avec Compose](https://docs.docker.com/compose/how-tos/startup-order/)
