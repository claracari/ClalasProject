import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import RecipeCard from '../components/RecipeCard.jsx';

function RecipeListPage() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getRecipes()
      .then(setRecipes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="page-header">
        <h1>Meine Rezepte</h1>
        <Link to="/recipes/new" className="btn btn-primary">
          + Neues Rezept
        </Link>
      </div>

      {error && <p className="alert alert-error">{error}</p>}
      {loading && <p>Lade Rezepte …</p>}

      {!loading && !error && recipes.length === 0 && (
        <p className="empty">Noch keine Rezepte vorhanden.</p>
      )}

      <div className="recipe-grid">
        {recipes.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </div>
    </>
  );
}

export default RecipeListPage;