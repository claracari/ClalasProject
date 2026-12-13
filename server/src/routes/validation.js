@@ -0,0 +1,69 @@
import { CATEGORIES } from './categories.js';

function toOptionalNumber(value) {
  if (value === undefined || value === null || value === '') return null;
  return Number(value);
}

// Prüft die Rezeptdaten aus dem Request.
// Gibt ein Objekt mit Fehlermeldungen (pro Feld) und den bereinigten Daten zurück.
export function validateRecipe(body) {
  const errors = {};

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const instructions = typeof body.instructions === 'string' ? body.instructions.trim() : '';
  const category = body.category;
  const servings = toOptionalNumber(body.servings);
  const prepTime = toOptionalNumber(body.prepTime);

  if (!title) {
    errors.title = 'Titel ist ein Pflichtfeld';
  } else if (title.length > 100) {
    errors.title = 'Titel darf maximal 100 Zeichen lang sein';
  }

  if (description.length > 500) {
    errors.description = 'Beschreibung darf maximal 500 Zeichen lang sein';
  }

  if (!CATEGORIES.includes(category)) {
    errors.category = 'Bitte eine gültige Kategorie auswählen';
  }

  if (servings !== null && (!Number.isInteger(servings) || servings < 1 || servings > 100)) {
    errors.servings = 'Portionen müssen eine ganze Zahl zwischen 1 und 100 sein';
  }

  if (prepTime !== null && (!Number.isInteger(prepTime) || prepTime < 1 || prepTime > 1440)) {
    errors.prepTime = 'Zubereitungszeit muss zwischen 1 und 1440 Minuten liegen';
  }

  if (!instructions) {
    errors.instructions = 'Zubereitung ist ein Pflichtfeld';
  }

  let ingredients = [];
  if (!Array.isArray(body.ingredients)) {
    errors.ingredients = 'Zutaten fehlen';
  } else {
    ingredients = body.ingredients
      .map((ing) => ({
        name: String(ing?.name ?? '').trim(),
        amount: String(ing?.amount ?? '').trim(),
        unit: String(ing?.unit ?? '').trim(),
      }))
      .filter((ing) => ing.name || ing.amount || ing.unit);

    if (ingredients.length === 0) {
      errors.ingredients = 'Mindestens eine Zutat angeben';
    } else if (ingredients.some((ing) => !ing.name)) {
      errors.ingredients = 'Jede Zutat braucht einen Namen';
    }
  }

  return {
    errors,
    data: { title, description, category, servings, prepTime, instructions, ingredients },
  };
}
