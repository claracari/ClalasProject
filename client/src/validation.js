// Clientseitige Validierung (gleiche Regeln wie im Backend)

function isValidNumber(value, min, max) {
  if (value === '' || value === null || value === undefined) return true;
  const number = Number(value);
  return Number.isInteger(number) && number >= min && number <= max;
}

export function validateRecipe(values) {
  const errors = {};

  if (!values.title.trim()) {
    errors.title = 'Bitte einen Titel eingeben';
  } else if (values.title.trim().length > 100) {
    errors.title = 'Der Titel darf maximal 100 Zeichen lang sein';
  }

  if (values.description.length > 500) {
    errors.description = 'Die Beschreibung darf maximal 500 Zeichen lang sein';
  }

  if (!values.category) {
    errors.category = 'Bitte eine Kategorie auswählen';
  }

  if (!isValidNumber(values.servings, 1, 100)) {
    errors.servings = 'Bitte eine ganze Zahl zwischen 1 und 100 eingeben';
  }

  if (!isValidNumber(values.prepTime, 1, 1440)) {
    errors.prepTime = 'Bitte eine Zeit zwischen 1 und 1440 Minuten eingeben';
  }

  const filledIngredients = values.ingredients.filter(
    (ing) => ing.name.trim() || ing.amount.trim() || ing.unit.trim()
  );
  if (filledIngredients.length === 0) {
    errors.ingredients = 'Bitte mindestens eine Zutat angeben';
  } else if (filledIngredients.some((ing) => !ing.name.trim())) {
    errors.ingredients = 'Jede Zutat braucht einen Namen';
  }

  if (!values.instructions.trim()) {
    errors.instructions = 'Bitte die Zubereitung beschreiben';
  }

  return errors;
}

export function validateCredentials(username, password) {
  const errors = {};

  if (username.trim().length < 3) {
    errors.username = 'Der Benutzername muss mindestens 3 Zeichen lang sein';
  } else if (username.includes(':')) {
    errors.username = 'Der Benutzername darf keinen Doppelpunkt enthalten';
  }

  if (password.length < 6) {
    errors.password = 'Das Passwort muss mindestens 6 Zeichen lang sein';
  }

  return errors;
}