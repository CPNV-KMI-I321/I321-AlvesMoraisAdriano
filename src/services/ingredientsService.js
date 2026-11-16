import * as Ingredient from '../entities/Ingredient.js';
import * as PizzaComposition from '../entities/PizzaComposition.js';

import {
  fail,
  validateId,
  validateIngredient
} from '../validation.js';

// Lister tous les ingrédients.
export function list() {
  return Ingredient.findAll();
}

// Récupérer un ingrédient.
export function get(id) {
  const ingredient = Ingredient.findById(validateId(id));

  if (!ingredient) {
    fail(404, 'Ingrédient introuvable.');
  }

  return ingredient;
}

// Créer un ingrédient.
export function create(body) {
  const data = validateIngredient(body);

  return Ingredient.create(data);
}

// Modifier un ingrédient.
export function update(id, body) {
  const validId = validateId(id);

  // Vérifier que l'ingrédient existe.
  get(validId);

  const data = validateIngredient(body);

  return Ingredient.update(validId, data);
}

// Supprimer un ingrédient.
export function remove(id) {
  const validId = validateId(id);

  // Vérifier que l'ingrédient existe.
  get(validId);

  // Interdire la suppression d'un ingrédient utilisé.
  if (PizzaComposition.isUsed(validId)) {
    fail(409, 'Ingrédient utilisé par une pizza.');
  }

  Ingredient.remove(validId);
}

// Vérifier que tous les ingrédients d'une composition existent.
export function ensureExist(ids) {
  for (const id of ids) {
    if (!Ingredient.findById(id)) {
      fail(400, `Ingrédient inexistant : ${id}.`);
    }
  }
}
