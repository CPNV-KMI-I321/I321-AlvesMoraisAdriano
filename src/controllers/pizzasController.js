import * as service from '../services/pizzasService.js';

// GET /api/pizzas
export function list(req, res) {
  res.json(service.list());
}

// GET /api/pizzas/:id
export function get(req, res) {
  res.json(service.get(req.params.id));
}

// POST /api/pizzas
export function create(req, res) {
  const pizza = service.create(req.body);

  // Retourner HTTP 201 et l'adresse de la nouvelle pizza.
  res.location(`/api/pizzas/${pizza.id}`)
      .status(201)
      .json(pizza);
}

// PUT /api/pizzas/:id
export function update(req, res) {
  res.json(service.update(req.params.id, req.body));
}

// DELETE /api/pizzas/:id
export function remove(req, res) {
  service.remove(req.params.id);

  // Retourner HTTP 204 sans contenu.
  res.sendStatus(204);
}
