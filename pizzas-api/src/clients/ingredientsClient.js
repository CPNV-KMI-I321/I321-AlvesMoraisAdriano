import { fail } from '../validation.js';

// Vérifier que chaque ingrédient existe via l'API Ingrédients.
export async function ensureExist(ids) {
  // Lire la configuration depuis les variables d'environnement.
  const baseUrl = process.env.INGREDIENTS_API_URL
      || 'http://localhost:3002';

  const timeout = Number(process.env.HTTP_TIMEOUT_MS || 2000);

  // Vérifier chaque ingrédient séparément.
  for (const id of ids) {
    let response;
    let ingredient;

    try {
      // Construire l'URL de la ressource.
      const url =
          `${baseUrl.replace(/\/$/, '')}/api/ingredients/${id}`;

      // Appel HTTP avec un délai maximal.
      response = await fetch(url, {
        signal: AbortSignal.timeout(timeout)
      });
    } catch {
      // Service inaccessible ou timeout.
      fail(503, 'Service Ingrédients indisponible.');
    }

    // Un ingrédient inexistant provoque une erreur métier 400.
    if (response.status === 404) {
      fail(400, `Ingrédient inexistant : ${id}.`);
    }

    // Toute autre réponse HTTP en erreur provoque 503.
    if (!response.ok) {
      fail(503, 'Réponse invalide du service Ingrédients.');
    }

    try {
      // Convertir la réponse HTTP en objet JavaScript.
      ingredient = await response.json();
    } catch {
      fail(503, 'Réponse JSON invalide du service Ingrédients.');
    }

    // Vérifier que l'ingrédient reçu est bien celui demandé.
    if (
        !ingredient ||
        typeof ingredient !== 'object' ||
        Array.isArray(ingredient) ||
        ingredient.id !== id
    ) {
      fail(503, 'Identifiant incohérent dans la réponse du service Ingrédients.');
    }
  }
}
