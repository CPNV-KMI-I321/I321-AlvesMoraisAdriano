# Exercice 2 — Types d’architecture et architecture N-tiers

**Durée :** 45 minutes · **Organisation :** en binômes · **Travail :** sans coder

L’objectif est de :

- distinguer une architecture monolithique d’une architecture en microservices ;
- distinguer le modèle client-serveur du modèle pair-à-pair (Peer-to-Peer ou P2P) ;
- répartir les responsabilités entre présentation, logique métier et données ;
- distinguer les couches logiques des tiers de déploiement et expliquer une architecture à trois tiers.

## Contexte

Le Foodtruck de l’exercice 1 souhaite proposer un site permettant aux clients de consulter les pizzas et de passer commande. Le pizzaïolo doit pouvoir modifier la carte et suivre les commandes.

Vous devez analyser plusieurs organisations possibles du système, puis proposer une architecture adaptée. Aucun code n’est demandé. Vous pouvez consulter les ressources en fin d’énoncé.

Pour cet exercice :

- **monolithe / microservices** décrit le découpage et le déploiement de l’application métier ;
- **client-serveur / pair-à-pair** décrit les rôles des participants dans les échanges étudiés ;
- une **couche** regroupe des responsabilités logiques ; un **tiers** correspond à leur déploiement sur une infrastructure séparée ;
- plusieurs couches peuvent partager un même tiers ; plusieurs machines qui exécutent le même rôle peuvent appartenir au même tiers ;
- les situations de la partie 1 sont indépendantes ; les parties 2 et 3 concernent le Foodtruck.

## 1. Reconnaître les architectures — 10 minutes

### 1.1. Monolithe ou microservices ?

Pour chaque situation, identifiez l’architecture de l’application métier et justifiez votre réponse par un indice précis de l’énoncé.

| N° | Situation | Monolithe ou microservices ? | Justification |
| --- | --- | --- | --- |
| 1 | Le catalogue, les commandes et les paiements sont des modules d’une seule application. Ils sont livrés ensemble dans un même programme serveur. |monolithe | un seul programme |
| 2 | Le catalogue, les commandes et les paiements sont des services autonomes. Chaque service est déployable séparément, communique par une API et gère ses propres données. |microservice | services autonomes |
| 3 | Pour accueillir davantage de clients, on lance quatre copies identiques du programme de la situation 1 derrière un répartiteur de charge. Chaque copie contient tous les modules. |Monolithe |1 copie contient tout les modules |

### 1.2. Client-serveur ou pair-à-pair ?

Identifiez le modèle des échanges décrits. Précisez qui demande et qui fournit les données. Si plusieurs modèles coexistent, indiquez lesquels et pour quels échanges.

| N° | Situation | Modèle des échanges | Rôles des participants |
| --- | --- | --- | --- |
| 4 | Les tablettes des clients demandent la carte au serveur du Foodtruck. Elles ne fournissent aucune donnée aux autres tablettes. | C-S| Tablette client - Foodtruck server|
| 5 | Des ordinateurs s’échangent directement des morceaux d’un fichier. Chacun peut télécharger des morceaux et transmettre ceux qu’il possède déjà. |P-P |seeding |
| 6 | Un serveur central fournit une liste d’ordinateurs possédant un fichier. Les ordinateurs utilisent ensuite cette liste pour échanger directement les morceaux entre eux. |P-P | Serveur de découverte pour modèle P-P |

## 2. Concevoir une architecture à trois tiers — 15 minutes

Le Foodtruck retient le déploiement suivant :

- **A :** le navigateur du client, qui affiche l’interface et exécute le code de présentation ;
- **B :** une machine virtuelle qui exécute une API regroupant tout le traitement métier dans une seule application déployable ;
- **C :** une autre machine virtuelle qui exécute le système de gestion de base de données.

Le navigateur communique uniquement avec l’API, en HTTPS. L’API envoie des requêtes SQL à la base par le protocole réseau du système de gestion de base de données choisi. Le navigateur n’accède jamais directement à la base de données. On ne représente pas le téléchargement initial des fichiers de l’interface.

### 2.1. Répartir les responsabilités

#### a. Associer les couches à leur emplacement

Associez chaque couche à son emplacement (**A**, **B** ou **C**) dans le déploiement décrit ci-dessus.

| Couche | Emplacement |
| --- | --- |
| Présentation |A |
| Logique métier | B|
| Données | C|

#### b. Associer les responsabilités aux couches

Pour chaque responsabilité, indiquez uniquement la couche concernée : **présentation**, **logique métier** ou **données**.

La vérification du prix relève des règles métier, même si la présentation propose aussi une validation de formulaire.

| N° | Responsabilité | Couche |
| --- | --- | --- |
| 1 | Afficher la carte des pizzas et le formulaire de commande. | P|
| 2 | Afficher le message de confirmation reçu après une commande. |P |
| 3 | Vérifier qu’un prix de pizza n’est pas négatif selon les règles métier. |M |
| 4 | Calculer le total d’une commande à partir des prix de référence. |M |
| 5 | Vérifier que l’utilisateur a le droit de modifier la carte. |M |
| 6 | Stocker durablement les pizzas et les commandes. | D|
| 7 | Exécuter une requête SQL pour retrouver une commande. |D |

#### c. Ajouter une couche au système

La couche métier contient actuellement les règles de commande et le code qui prépare les requêtes SQL. Vous souhaitez isoler ce code pour pouvoir changer de système de base de données en limitant les modifications des règles métier.

1. Proposez un nom pour cette nouvelle couche.
2. Donnez deux responsabilités de cette couche et une responsabilité qui doit rester dans la couche métier.
3. Dessinez un schéma des **quatre couches**, avec des flèches indiquant le sens des appels.

**Réponse :**

### 2.3. Séparer les responsabilités

**1. Nom de la nouvelle couche :**

Couche d'accès aux données (DAL – *Data Access Layer*).

**2. Responsabilités :**

- Exécuter les requêtes SQL et récupérer les données.
- Gérer les échanges avec la base de données et isoler le code SQL pour faciliter un changement de SGBD.

**Responsabilité qui reste dans la couche métier :**

- Appliquer les règles métier, notamment valider une commande et calculer son total.

**3. Schéma des quatre couches :**

```mermaid
flowchart TB
    A["1. Couche Présentation<br/>Frontend"]
    B["2. Couche Métier<br/>Règles de commande"]
    C["3. Couche Accès aux données<br/>DAL"]
    D[("4. Couche Données<br/>Base de données")]

    A -->|"Appels"| B
    B -->|"Appels"| C
    C -->|"Requêtes SQL"| D

    D -.->|"Résultats"| C
    C -.->|"Données"| B
    B -.->|"Réponse"| A
```

Chaque couche communique uniquement avec la couche directement inférieure. Cela facilite la maintenance et permet de changer de base de données sans modifier les règles métier.

Cette variante concerne uniquement la question c. La suite reprend l’architecture initiale à trois couches.

### 2.2. Représenter les échanges

Dessinez le schéma des trois tiers en Mermaid ou dans un bloc de texte Markdown. Indiquez :

1. le nom de chaque tiers et son emplacement ;
2. les liens autorisés, avec les protocoles ;
3. les flèches des demandes et des réponses.

Décrivez ensuite en **quatre à six étapes** le parcours d’une commande, depuis le clic sur « Commander » jusqu’à l’affichage de la confirmation. Le serveur doit valider la commande et calculer son total avant de l’enregistrer.

**Schéma et étapes :**

### 2.2. Représenter les échanges

#### Schéma des trois tiers

```mermaid
flowchart TB
    A["Tier 1 : Frontend<br/>Navigateur client"]
    B["Tier 2 : Backend<br/>Serveur applicatif"]
    C[("Tier 3 : Base de données<br/>MySQL")]

    A -->|"HTTPS : demande de commande"| B
    B -->|"HTTPS : confirmation / erreur"| A
    B -->|"SQL : lecture / écriture"| C
    C -->|"Résultats des requêtes"| B
```

- **Tier 1 – Frontend :** affiche l'interface et reçoit les actions du client.
- **Tier 2 – Backend :** traite et valide les commandes, calcule les totaux.
- **Tier 3 – Base de données :** stocke les produits et les commandes.

La communication directe entre le frontend et la base de données est interdite.

#### Parcours d'une commande

1. Le client clique sur **« Commander »** et le frontend envoie le panier au backend via HTTPS.
2. Le backend vérifie les produits, les quantités et les disponibilités.
3. Le backend récupère les prix et calcule le total de la commande.
4. Si la commande est valide, le backend l'enregistre dans la base de données via SQL.
5. La base de données confirme l'enregistrement au backend.
6. Le backend renvoie une réponse HTTPS et le frontend affiche la confirmation au client.

### 2.3. Distinguer couches et tiers

On considère une application qui conserve les mêmes trois couches logiques : présentation, logique métier et données. Pour chaque déploiement ci-dessous, indiquez le nombre de tiers selon les conventions de l’exercice.

| Déploiement | Nombre de tiers | Justification |
| --- | --- | --- |
| Une application locale affiche l’interface, effectue les calculs et utilise une base embarquée sur le même poste, sans autre machine. | 1| sans autre machine|
| Une application de bureau affiche l’interface et exécute la logique métier sur le poste utilisateur. Elle accède directement à une base sur un serveur distant. | 2|1 seul serveur distant |
| Le navigateur assure la présentation, une machine virtuelle exécute l’API métier et une autre machine virtuelle héberge la base, comme dans le Foodtruck. |3 |3 tiers si deux serveur pour les vm ou 2 tiers si un seul seveur |

## 3. Justifier un choix d’architecture — 10 minutes

Répondez en deux ou trois phrases par question en vous appuyant sur les contraintes données.

### 3.1. Démarrer avec une petite équipe

Deux développeurs réalisent le site du Foodtruck. Le trafic est faible, les fonctionnalités sont simples et les mises à jour peuvent être livrées ensemble. L’équipe dispose de peu de temps pour gérer l’infrastructure.

Choisiriez-vous un monolithe ou des microservices pour l’API métier ? Donnez un avantage et une limite de votre choix.

**Réponse :**

Je choisirais un monolithe, car il est plus simple à développer, déployer et maintenir avec seulement deux développeurs. Sa limite est qu'il devient plus difficile à faire évoluer lorsque l'application grandit et que plusieurs équipes travaillent dessus.

### 3.2. Faire évoluer la plateforme

Le Foodtruck devient une plateforme pour 200 restaurants. Trois équipes gèrent respectivement le catalogue, les commandes et les paiements. Elles doivent publier leurs évolutions séparément. Les paiements nécessitent davantage de capacité à certaines heures. L’organisation dispose désormais d’une équipe d’exploitation.

Quel découpage proposeriez-vous ? Donnez un bénéfice lié aux contraintes et une difficulté supplémentaire à gérer.

**Réponse :**
Je proposerais une architecture en microservices, avec un service pour le catalogue, un pour les commandes et un pour les paiements. Cela permet à chaque équipe de travailler et de déployer indépendamment, mais augmente la complexité de gestion, de communication et de surveillance des services.

### 3.3. Combiner les notions

Dans le déploiement de la partie 2, l’API métier est-elle monolithique ou composée de microservices ? Quel est le modèle des échanges entre le navigateur et l’API ? Combien de tiers sont représentés ? Expliquez pourquoi ces réponses sont compatibles.

**Réponse :**

L'API métier est monolithique, car ses fonctionnalités sont regroupées dans une seule application. Les échanges entre le navigateur et l'API suivent un modèle client-serveur, et l'architecture représente trois tiers : présentation, logique métier et données. Ces notions sont compatibles, car les tiers décrivent la séparation des responsabilités, tandis que le monolithe décrit la manière dont l'application métier est organisée et déployée.

## 4. Vrai ou faux : vérifier une architecture — 10 minutes

Indiquez **Vrai** ou **Faux**. Corrigez chaque proposition fausse.

| N° | Proposition | Vrai ou faux ? | Correction si faux |
| --- | --- | --- | --- |
| 1 | Une application qui possède trois couches logiques est forcément déployée sur trois tiers. |faux |peut l'être sur 1 ou 2 aussi |
| 2 | Une API métier monolithique peut participer à une architecture à trois tiers. |Vrai | |
| 3 | Exécuter plusieurs copies identiques d’un monolithe transforme automatiquement l’application en microservices. | Faux| c'est pas vrai|
| 4 | Dans un échange pair-à-pair, un même participant peut demander des données et en fournir. |Vrai | |
| 5 | Si un serveur aide les participants à se découvrir, les transferts de fichiers entre eux ne peuvent pas être pair-à-pair. |Faux | Il peut|
| 6 | Dans l’architecture du Foodtruck de la partie 2, le navigateur peut contourner l’API et modifier directement la base. |Faux | Ce serait pas idéal|
| 7 | Les microservices suppriment les problèmes de panne réseau entre les composants. |Faux |L'architecture ne changent pas la dépendance des modules entre eux |
| 8 | Une architecture N-tiers comporte obligatoirement exactement trois tiers. | Faux|C'est pas vrai sinon on l'appelerait 3-tiers et pas n-tiers |

## Livrable

Placez le fichier `exercice-2.md` dans un dossier `exercice/` à la racine de votre dépôt.

## Ressources

- [AWS — Monolithe et microservices](https://aws.amazon.com/compare/the-difference-between-monolithic-and-microservices-architecture/)
- [Microsoft Learn — Architecture en microservices](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/microservices)
- [MDN — La relation client-serveur](https://developer.mozilla.org/fr/docs/Learn_web_development/Extensions/Server-side/First_steps/Client-Server_overview)
- [RFC 5694 — Architectures pair-à-pair, sections 2 et 3 (anglais)](https://www.rfc-editor.org/rfc/rfc5694)
- [IBM — Architecture à trois tiers (anglais)](https://www.ibm.com/think/topics/three-tier-architecture)
- [Microsoft Learn — Architecture N-tiers (anglais)](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/n-tier)
