import { Router } from 'express'; //import Router so wecan define recipes URL routes
import db from '../db.js'; //import database connection (ermöglicht read and write recipe data)

const router = Router();

function findRecipe(id, userId) { //find recipe
  return db.prepare('SELECT * FROM recipes WHERE id = ? AND user_id = ?').get(id, userId); //Looks up one recipe and checks user_id to verify access
}

router.get('/', (req, res) => { //GET to fetch all recipes
  const recipes = db
    .prepare('SELECT * FROM recipes WHERE user_id = ? ORDER BY created_at DESC') //selects all recipes by user_id (newest first)
    .all(req.user.id);
  res.json(recipes); //sends back as json
});

router.get('/:id', (req, res) => { //GET to fetch one specific recipe
  const recipe = findRecipe(req.params.id, req.user.id); //returns recipe by id
  if (!recipe) {
    return res.status(404).json({ error: 'Rezept nicht gefunden' }); //no matching recipe by user (404 not found)
  }
  res.json(recipe);
});

router.post('/', (req, res) => { //POST to create new recipes from data sent in request body
  const { title, description, category, servings, prepTime, instructions } = req.body; //expected recipe fields in req.body

  const result = db
    .prepare(
      `INSERT INTO recipes (user_id, title, description, category, servings, prep_time, instructions)
       VALUES (?, ?, ?, ?, ?, ?, ?)` //Insert the new row safely using placeholder (? - protect against SQL injection)
    )
    .run(req.user.id, title, description, category, servings, prepTime, instructions);

  res.status(201).json(findRecipe(result.lastInsertRowid, req.user.id)); //fetch the new row and return 201 (Created)
});

router.put('/:id', (req, res) => { //PUT /:id Update an existing Recipe by id
  const recipe = findRecipe(req.params.id, req.user.id);
  if (!recipe) {
    return res.status(404).json({ error: 'Rezept nicht gefunden' }); //no matching recipe by user (404 not found)
  }

  const { title, description, category, servings, prepTime, instructions } = req.body;
  db.prepare( //update the fields and refresh the update time to the current time
    `UPDATE recipes
     SET title = ?, description = ?, category = ?, servings = ?, prep_time = ?,
         instructions = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(title, description, category, servings, prepTime, instructions, recipe.id);

  res.json(findRecipe(recipe.id, req.user.id)); //send back the updated Recipe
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