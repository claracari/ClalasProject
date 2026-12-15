import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';

function RecipeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [error, setError] = useState('');
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    api
      .getRecipe(id)
      .then(setRecipe)
      .catch((err) => setError(err.message));
  }, [id]);

    async function handleDelete() {
    if (!window.confirm(`Rezept "${recipe.title}" wirklich löschen?`)) {
      return;
    }
    try {
      await api.deleteRecipe(id);
      navigate('/');
    } catch (err) {
      setDeleteError(err.message);
    }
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
    <article className="card recipe-detail">
      <Link to="/" className="back-link">
        ← Zurück zur Übersicht
      </Link>

<div className="detail-actions">
        <Link to={`/recipes/${recipe.id}/edit`} className="btn">
          Bearbeiten
        </Link>
        <button type="button" className="btn btn-danger" onClick={handleDelete}>
          Löschen
        </button>
      </div>

      {deleteError && <p className="alert alert-error">{deleteError}</p>}

      <span className="badge">{recipe.category}</span>
      <h1>{recipe.title}</h1>
      {recipe.description && <p className="lead">{recipe.description}</p>}

      <div className="recipe-meta">
        {recipe.prepTime && <span>⏱ {recipe.prepTime} Minuten</span>}
        {recipe.servings && <span>🍽 {recipe.servings} Portionen</span>}
      </div>

      <div className="recipe-columns">
        <section>
          <h2>Zutaten</h2>
          <ul className="ingredient-list">
            {recipe.ingredients.map((ing) => (
              <li key={ing.id}>
                <span className="ingredient-amount">
                  {ing.amount} {ing.unit}
                </span>
                {ing.name}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Zubereitung</h2>
          <p className="instructions">{recipe.instructions}</p>
        </section>
      </div>
    </article>
  );
}

export default RecipeDetailPage;