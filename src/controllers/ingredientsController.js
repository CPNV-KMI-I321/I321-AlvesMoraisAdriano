import * as service from '../services/ingredientsService.js';

// GET /api/ingredients
export function list(req, res) {
  res.json(service.list());
}

// GET /api/ingredients/:id
export function get(req, res) {
  res.json(service.get(req.params.id));
}

// POST /api/ingredients
export function create(req, res) {
  const ingredient = service.create(req.body);

  // Retourner HTTP 201 avec l'en-tête Location.
  res.location(`/api/ingredients/${ingredient.id}`)
      .status(201)
      .json(ingredient);
}

// PUT /api/ingredients/:id
export function update(req, res) {
  res.json(service.update(req.params.id, req.body));
}

// DELETE /api/ingredients/:id
export function remove(req, res) {
  service.remove(req.params.id);

  // Retourner HTTP 204 sans contenu.
  res.sendStatus(204);
}
