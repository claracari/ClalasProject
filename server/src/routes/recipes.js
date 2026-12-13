import { Router } from 'express'; //import Router so wecan define recipes URL routes
import db from '../db.js'; //import database connection (ermöglicht read and write recipe data)
import { validateRecipe } from '../validation.js';
const router = Router();

function findRecipe(id, userId) { //find recipe
  return db.prepare('SELECT * FROM recipes WHERE id = ? AND user_id = ?').get(id, userId); //Looks up one recipe and checks user_id to verify access
}

function getIngredients(recipeId) {
  return db
    .prepare('SELECT id, name, amount, unit FROM ingredients WHERE recipe_id = ? ORDER BY position')
    .all(recipeId);
}

function saveIngredients(recipeId, ingredients) {
  db.prepare('DELETE FROM ingredients WHERE recipe_id = ?').run(recipeId);

  const insert = db.prepare(
    'INSERT INTO ingredients (recipe_id, name, amount, unit, position) VALUES (?, ?, ?, ?, ?)'
  );
  ingredients.forEach((ing, index) => {
    insert.run(recipeId, ing.name, ing.amount || null, ing.unit || null, index);
  });
}

// DB-Spalten in das Format für das Frontend umwandeln
function toRecipe(row, withIngredients = false) {
  const recipe = {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    servings: row.servings,
    prepTime: row.prep_time,
    instructions: row.instructions,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
  if (withIngredients) {
    recipe.ingredients = getIngredients(row.id);
  }
  return recipe;
}


// GET /api/recipes?search=...&category=...
// search durchsucht den Titel und die Zutaten
router.get('/', (req, res) => { //GET to fetch all recipes
  const search = (req.query.search || '').trim();
  const category = req.query.category || '';

  let sql = 'SELECT * FROM recipes r WHERE r.user_id = ?';
  const params = [req.user.id];

  if (search) {
    sql += ` AND (r.title LIKE ? OR EXISTS (
      SELECT 1 FROM ingredients i WHERE i.recipe_id = r.id AND i.name LIKE ?
    ))`;
    params.push(`%${search}%`, `%${search}%`);
  }

  if (category) {
    sql += ' AND r.category = ?';
    params.push(category);
  }

  sql += ' ORDER BY r.created_at DESC';

  const rows = db.prepare(sql).all(...params);
  res.json(rows.map((row) => toRecipe(row))); //sends back as json
});

router.get('/:id', (req, res) => { //GET to fetch one specific recipe
  const recipe = findRecipe(req.params.id, req.user.id); //returns recipe by id
  if (!recipe) {
    return res.status(404).json({ error: 'Rezept nicht gefunden' }); //no matching recipe by user (404 not found)
  }
  res.json(toRecipe(recipe, true));
});

const createRecipe = db.transaction((userId, data) => {

  const result = db
    .prepare(
      `INSERT INTO recipes (user_id, title, description, category, servings, prep_time, instructions)
       VALUES (?, ?, ?, ?, ?, ?, ?)` //Insert the new row safely using placeholder (? - protect against SQL injection)
    )
    .run(userId, data.title, data.description, data.category, data.servings, data.prepTime, data.instructions);
  
  saveIngredients(result.lastInsertRowid, data.ingredients);
  return result.lastInsertRowid;
});

const updateRecipe = db.transaction((recipeId, data) => {
  db.prepare( //update the fields and refresh the update time to the current time
    `UPDATE recipes
     SET title = ?, description = ?, category = ?, servings = ?, prep_time = ?,
         instructions = ?, updated_at = datetime('now')
     WHERE id = ?`
 ).run(data.title, data.description, data.category, data.servings, data.prepTime, data.instructions, recipeId);

  saveIngredients(recipeId, data.ingredients);
});

router.post('/', (req, res) => {
  const { errors, data } = validateRecipe(req.body);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: 'Ungültige Eingaben', fields: errors });
  }

  const id = createRecipe(req.user.id, data);
  res.status(201).json(toRecipe(findRecipe(id, req.user.id), true));
});

router.put('/:id', (req, res) => {
  const recipe = findRecipe(req.params.id, req.user.id);
  if (!recipe) {
    return res.status(404).json({ error: 'Rezept nicht gefunden' });
  }
 const { errors, data } = validateRecipe(req.body);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: 'Ungültige Eingaben', fields: errors });
  }

  updateRecipe(recipe.id, data);
  res.json(toRecipe(findRecipe(recipe.id, req.user.id), true));
});

router.delete('/:id', (req, res) => { //Delete recipe by id
  const recipe = findRecipe(req.params.id, req.user.id);
  if (!recipe) {
    return res.status(404).json({ error: 'Rezept nicht gefunden' }); //no matching recipe by user (404 not found)
  }

  db.prepare('DELETE FROM recipes WHERE id = ?').run(recipe.id);
  res.status(204).end(); //204 = success
});

export default router;
