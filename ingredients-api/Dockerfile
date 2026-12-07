# Image Node.js 24 basée sur Debian Bookworm.
FROM node:24-bookworm-slim

# Dossier de travail du conteneur.
WORKDIR /app

# Copier les fichiers de gestion des dépendances.
COPY package.json package-lock.json ./

# Installer les dépendances de production.
RUN npm ci --omit=dev

# Copier le code source de l'API.
COPY src ./src

# Créer le dossier de la base SQLite.
# Donner les droits à l'utilisateur node.
RUN mkdir -p /app/data && \
    chown -R node:node /app/data

# Configuration de l'application.
ENV NODE_ENV=production
ENV PORT=3002
ENV DB_PATH=./data/ingredients.sqlite

# Port utilisé par l'API Ingrédients.
EXPOSE 3002

# Exécuter l'application sans utiliser root.
USER node

# Démarrer le serveur.
CMD ["node", "src/server.js"]
