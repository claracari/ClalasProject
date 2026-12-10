import { Router } from 'express';
import db from '../db.js';

const router = Router();

function findRecipe(id, userId) {
  return db.prepare('SELECT * FROM recipes WHERE id = ? AND user_id = ?').get(id, userId); //Looks up one recipe and checks user_id to verify access
}

router.get('/', (req, res) => {
  const recipes = db
    .prepare('SELECT * FROM recipes WHERE user_id = ? ORDER BY created_at DESC') //selects all recipes by user_id (newest first)
    .all(req.user.id);
  res.json(recipes); //sends back as json
});

router.get('/:id', (req, res) => { //get one recipe
  const recipe = findRecipe(req.params.id, req.user.id); //returns recipe by id
  if (!recipe) {
    return res.status(404).json({ error: 'Rezept nicht gefunden' }); //no matching recipe (404 not found)
  }
  res.json(recipe);
});

router.post('/', (req, res) => { //create new recipe
  const { title, description, category, servings, prepTime, instructions } = req.body; //recipe fields in req.body

  const result = db
    .prepare(
      `INSERT INTO recipes (user_id, title, description, category, servings, prep_time, instructions)
       VALUES (?, ?, ?, ?, ?, ?, ?)` //placeholder (protect against SQL injection)
    )
    .run(req.user.id, title, description, category, servings, prepTime, instructions);

  res.status(201).json(findRecipe(result.lastInsertRowid, req.user.id));
});

router.put('/:id', (req, res) => { //Update Recipe
  const recipe = findRecipe(req.params.id, req.user.id);
  if (!recipe) {
    return res.status(404).json({ error: 'Rezept nicht gefunden' });
  }

  const { title, description, category, servings, prepTime, instructions } = req.body;
  db.prepare(
    `UPDATE recipes
     SET title = ?, description = ?, category = ?, servings = ?, prep_time = ?,
         instructions = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(title, description, category, servings, prepTime, instructions, recipe.id);

  res.json(findRecipe(recipe.id, req.user.id));
});

router.delete('/:id', (req, res) => { //Delete recipe
  const recipe = findRecipe(req.params.id, req.user.id);
  if (!recipe) {
    return res.status(404).json({ error: 'Rezept nicht gefunden' });
  }

  db.prepare('DELETE FROM recipes WHERE id = ?').run(recipe.id);
  res.status(204).end();
});

export default router;