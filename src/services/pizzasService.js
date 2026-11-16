import { db } from '../config/database.js';
import * as Pizza from '../entities/Pizza.js';
import * as PizzaComposition from '../entities/PizzaComposition.js';
import * as Ingredients from './ingredientsService.js';

import {
  fail,
  validateId,
  validatePizza,
  validateIngredientIds
} from '../validation.js';

// Ajouter la composition à la réponse d'une pizza.
function withComposition(pizza) {
  return {
    ...pizza,
    ingredientIds: PizzaComposition.ingredientIds(pizza.id)
  };
}

// Exécuter plusieurs opérations dans une transaction.
// Si une opération échoue, toutes les modifications sont annulées.
function inTransaction(operation) {
  db.exec('BEGIN IMMEDIATE');

  try {
    const result = operation();

    // Enregistrer définitivement toutes les modifications.
    db.exec('COMMIT');

    return result;
  } catch (error) {
    // Annuler les modifications en cas d'erreur.
    db.exec('ROLLBACK');

    throw error;
  }
}

// Récupérer toutes les pizzas et leurs ingrédients.
export function list() {
  return Pizza.findAll().map(withComposition);
}

// Récupérer une pizza selon son identifiant.
export function get(id) {
  const pizza = Pizza.findById(validateId(id));

  if (!pizza) {
    fail(404, 'Pizza introuvable.');
  }

  return withComposition(pizza);
}

// Créer une pizza avec ses ingrédients.
export function create(body) {
  // Vérifier les données de la pizza.
  const data = validatePizza(body);

  // Vérifier la liste des identifiants d'ingrédients.
  const ids = validateIngredientIds(body.ingredientIds);

  return inTransaction(() => {
    // Tous les ingrédients doivent exister.
    Ingredients.ensureExist(ids);

    // Interdire les noms de pizza déjà utilisés.
    if (Pizza.findByName(data.name)) {
      fail(409, 'Nom de pizza déjà utilisé.');
    }

    // Créer la pizza.
    const pizza = Pizza.create(data);

    // Enregistrer sa composition.
    PizzaComposition.replace(pizza.id, ids);

    // Retourner la pizza avec ses ingrédients.
    return withComposition(pizza);
  });
}

// Modifier une pizza et sa composition.
export function update(id, body) {
  const validId = validateId(id);
  const data = validatePizza(body);
  const ids = validateIngredientIds(body.ingredientIds);

  return inTransaction(() => {
    // Vérifier que la pizza existe.
    const current = Pizza.findById(validId);

    if (!current) {
      fail(404, 'Pizza introuvable.');
    }

    // Vérifier l'existence des ingrédients.
    Ingredients.ensureExist(ids);

    // Vérifier que le nom n'est pas utilisé par une autre pizza.
    const duplicate = Pizza.findByName(data.name);

    if (duplicate && duplicate.id !== validId) {
      fail(409, 'Nom de pizza déjà utilisé.');
    }

    // Modifier la pizza.
    const pizza = Pizza.update(validId, data);

    // Remplacer ses ingrédients.
    PizzaComposition.replace(validId, ids);

    return withComposition(pizza);
  });
}

// Supprimer une pizza.
export function remove(id) {
  const validId = validateId(id);

  // Les associations sont supprimées automatiquement
  // grâce à ON DELETE CASCADE.
  if (!Pizza.remove(validId)) {
    fail(404, 'Pizza introuvable.');
  }
}
