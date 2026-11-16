import { db } from '../config/database.js';

// Récupérer toutes les pizzas.
export function findAll() {
  return db.prepare(
      'SELECT * FROM pizzas ORDER BY id'
  ).all();
}

// Récupérer une pizza selon son identifiant.
export function findById(id) {
  return db.prepare(
      'SELECT * FROM pizzas WHERE id = ?'
  ).get(id);
}

// Créer une nouvelle pizza.
export function create({ name, description, price, imageUrl }) {
  const result = db.prepare(`
    INSERT INTO pizzas (name, description, price, imageUrl)
    VALUES (?, ?, ?, ?)
  `).run(name, description, price, imageUrl);

  // Retourner la pizza créée.
  return findById(Number(result.lastInsertRowid));
}

// Modifier une pizza existante.
export function update(id, { name, description, price, imageUrl }) {
  db.prepare(`
    UPDATE pizzas
    SET name = ?, description = ?, price = ?, imageUrl = ?
    WHERE id = ?
  `).run(name, description, price, imageUrl, id);

  return findById(id);
}

// Supprimer une pizza.
export function remove(id) {
  return db.prepare(
      'DELETE FROM pizzas WHERE id = ?'
  ).run(id).changes > 0;
}

// Rechercher une pizza par nom, sans distinguer les majuscules.
export function findByName(name) {
  return db.prepare(
      'SELECT * FROM pizzas WHERE name = ? COLLATE NOCASE'
  ).get(name);
}
