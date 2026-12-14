import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import RecipeForm from '../components/RecipeForm.jsx';

// null-Werte aus der API in leere Strings umwandeln, damit die Inputs kontrolliert bleiben
function toFormValues(recipe) {
  return {
    title: recipe.title,
    description: recipe.description || '',
    category: recipe.category,
    servings: recipe.servings ?? '',
    prepTime: recipe.prepTime ?? '',
    instructions: recipe.instructions,
    ingredients: recipe.ingredients.map((ing) => ({
      name: ing.name,
      amount: ing.amount || '',
      unit: ing.unit || '',
    })),
  };
}

function EditRecipePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getRecipe(id)
      .then(setRecipe)
      .catch((err) => setError(err.message));
  }, [id]);

  async function handleSubmit(values) {
    await api.updateRecipe(id, values);
    navigate(`/recipes/${id}`);
  }

  if (error) {
    return (
      <>
        <p className="alert alert-error">{error}</p>
        <Link to="/">Zurück zur Übersicht</Link>
      </>
    );
  }

  if (!recipe) {
    return <p>Lade Rezept …</p>;
  }

  return (
    <>
      <h1>Rezept bearbeiten</h1>
      <RecipeForm
        initialValues={toFormValues(recipe)}
        onSubmit={handleSubmit}
        submitLabel="Änderungen speichern"
      />
      <Link to={`/recipes/${id}`} className="back-link cancel-link">
        Abbrechen
      </Link>
    </>
  );
}

export default EditRecipePage;