import { db } from '../config/database.js';

// Récupérer les identifiants des ingrédients d'une pizza.
export function ingredientIds(pizzaId) {
  return db.prepare(`
        SELECT ingredient_id
        FROM pizza_ingredients
        WHERE pizza_id = ?
        ORDER BY ingredient_id
    `).all(pizzaId).map(row => row.ingredient_id);
}

// Remplacer la composition complète d'une pizza.
// Cette méthode doit être appelée à l'intérieur d'une transaction.
export function replace(pizzaId, ids) {
  // Supprimer les anciennes associations.
  db.prepare(
      'DELETE FROM pizza_ingredients WHERE pizza_id = ?'
  ).run(pizzaId);

  // Préparer l'insertion des nouvelles associations.
  const insert = db.prepare(`
        INSERT INTO pizza_ingredients (pizza_id, ingredient_id)
        VALUES (?, ?)
    `);

  // Associer chaque ingrédient à la pizza.
  for (const id of ids) {
    insert.run(pizzaId, id);
  }
}

// Vérifier si un ingrédient est utilisé par une pizza.
export function isUsed(ingredientId) {
  return Boolean(
      db.prepare(`
            SELECT 1
            FROM pizza_ingredients
            WHERE ingredient_id = ?
            LIMIT 1
        `).get(ingredientId)
  );
}
