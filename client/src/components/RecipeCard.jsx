import { Link } from 'react-router-dom';

function RecipeCard({ recipe }) {
  return (
    <Link to={`/recipes/${recipe.id}`} className="recipe-card">
      <span className="badge">{recipe.category}</span>
      <h2>{recipe.title}</h2>
      {recipe.description && <p>{recipe.description}</p>}
      <div className="recipe-meta">
        {recipe.prepTime && <span>⏱ {recipe.prepTime} Min.</span>}
        {recipe.servings && <span>🍽 {recipe.servings} Portionen</span>}
      </div>
    </Link>
  );
}

export default RecipeCard;