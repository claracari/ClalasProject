import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import RecipeCard from '../components/RecipeCard.jsx';

function RecipeListPage() {
    // Suche und Filter stehen in der URL, damit sie beim Zurück-Navigieren erhalten bleiben
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';

  const [searchInput, setSearchInput] = useState(search);
  const [categories, setCategories] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
        api.getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .getRecipes({ search, category })
      .then(setRecipes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [search, category]);

  // Suchfeld anpassen, wenn sich die URL von außen ändert (z. B. Klick auf "Alle Rezepte")
  useEffect(() => {
    if (searchInput.trim() !== search) {
      setSearchInput(search);
    }
  }, [search]);

  // Suche erst nach kurzer Pause abschicken, nicht bei jedem Tastendruck
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (searchInput.trim() !== search) {
        updateParams({ search: searchInput.trim() });
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  function updateParams(changes) {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setSearchParams(next, { replace: true });
  }

  function resetFilters() {
    setSearchInput('');
    setSearchParams({}, { replace: true });
  }

  const hasFilter = search || category;

  return (
    <>
      <div className="page-header">
        <h1>Meine Rezepte</h1>
        <Link to="/recipes/new" className="btn btn-primary">
          + Neues Rezept
        </Link>
      </div>

       <div className="filter-bar">
        <input
          type="search"
          placeholder="Nach Rezept oder Zutat suchen …"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          aria-label="Suche"
        />
        <select
          value={category}
          onChange={(e) => updateParams({ category: e.target.value })}
          aria-label="Kategorie"
        >
          <option value="">Alle Kategorien</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        {hasFilter && (
          <button type="button" className="btn" onClick={resetFilters}>
            Zurücksetzen
          </button>
        )}
      </div>

      {error && <p className="alert alert-error">{error}</p>}
      {loading && <p>Lade Rezepte …</p>}

      {!loading && !error && recipes.length === 0 && (
        <p className="empty">
          {hasFilter ? 'Keine passenden Rezepte gefunden.' : 'Noch keine Rezepte vorhanden.'}
        </p>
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