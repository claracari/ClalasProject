import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import RecipeForm from '../components/RecipeForm.jsx';

function NewRecipePage() {
const navigate = useNavigate();

  async function handleSubmit(values) {
    const recipe = await api.createRecipe(values);
    navigate(`/recipes/${recipe.id}`);
  }

  return (
    <>
      <h1>Neues Rezept</h1>
      <RecipeForm onSubmit={handleSubmit} submitLabel="Rezept speichern" />
    </>
  );
}

export default NewRecipePage;