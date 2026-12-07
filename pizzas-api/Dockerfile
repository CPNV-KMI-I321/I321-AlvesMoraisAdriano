# Image Node.js 24 basée sur Debian Bookworm.
FROM node:24-bookworm-slim

# Dossier de travail du conteneur.
WORKDIR /app

# Copier les manifestes NPM.
COPY package.json package-lock.json ./

# Installer les dépendances de production.
RUN npm ci --omit=dev

# Copier le code source.
COPY src ./src

# Préparer le dossier de stockage SQLite.
RUN mkdir -p /app/data && \
    chown -R node:node /app/data

# Configuration de l'application.
ENV NODE_ENV=production
ENV PORT=3001
ENV DB_PATH=./data/pizzas.sqlite

# Port utilisé par l'API Pizzas.
EXPOSE 3001

# Utilisateur non privilégié.
USER node

# Démarrer le serveur.
CMD ["node", "src/server.js"]