import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

// Utiliser une base propre au Starter 3.
const path = process.env.DB_PATH || './data/starter-3.sqlite';

if (path !== ':memory:') {
    mkdirSync(dirname(resolve(path)), { recursive: true });
}

// Création de la connexion SQLite.
export const db = new DatabaseSync(path);

// Configuration et création des tables.
db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS pizzas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        price REAL NOT NULL CHECK (price >= 0),
        imageUrl TEXT
    );

    CREATE TABLE IF NOT EXISTS ingredients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL NOT NULL CHECK (price >= 0)
    );

    -- Empêche les doublons de noms, même avec une casse différente.
    CREATE UNIQUE INDEX IF NOT EXISTS idx_pizzas_name_nocase
        ON pizzas(name COLLATE NOCASE);

    -- Table d'association entre les pizzas et les ingrédients.
    CREATE TABLE IF NOT EXISTS pizza_ingredients (
        pizza_id INTEGER NOT NULL,
        ingredient_id INTEGER NOT NULL,

        PRIMARY KEY (pizza_id, ingredient_id),

        -- Supprimer une pizza supprime automatiquement ses associations.
        FOREIGN KEY (pizza_id)
            REFERENCES pizzas(id) ON DELETE CASCADE,

        -- Interdire la suppression d'un ingrédient utilisé.
        FOREIGN KEY (ingredient_id)
            REFERENCES ingredients(id) ON DELETE RESTRICT
    );
`);
