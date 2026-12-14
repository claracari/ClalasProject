import { useEffect, useState } from 'react';
import { api } from '../api.js';

const emptyIngredient = { name: '', amount: '', unit: '' };

const emptyRecipe = {
  title: '',
  description: '',
  category: '',
  servings: '',
  prepTime: '',
  instructions: '',
  ingredients: [{ ...emptyIngredient }],
};

function RecipeForm({ initialValues = emptyRecipe, onSubmit, submitLabel }) {
  const [values, setValues] = useState(initialValues);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  function handleChange(e) {
    setValues({ ...values, [e.target.name]: e.target.value });
  }

  function handleIngredientChange(index, field, value) {
    const ingredients = values.ingredients.map((ing, i) =>
      i === index ? { ...ing, [field]: value } : ing
    );
    setValues({ ...values, ingredients });
  }

  function addIngredient() {
    setValues({ ...values, ingredients: [...values.ingredients, { ...emptyIngredient }] });
  }

  function removeIngredient(index) {
    setValues({ ...values, ingredients: values.ingredients.filter((_, i) => i !== index) });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form className="card recipe-form" onSubmit={handleSubmit}>
      {error && <p className="alert alert-error">{error}</p>}

      <div className="form-group">
        <label htmlFor="title">Titel *</label>
        <input id="title" name="title" value={values.title} onChange={handleChange} />
      </div>

      <div className="form-group">
        <label htmlFor="description">Kurzbeschreibung</label>
        <input
          id="description"
          name="description"
          value={values.description}
          onChange={handleChange}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="category">Kategorie *</label>
          <select id="category" name="category" value={values.category} onChange={handleChange}>
            <option value="">Bitte wählen</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="servings">Portionen</label>
          <input
            id="servings"
            name="servings"
            type="number"
            min="1"
            value={values.servings}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="prepTime">Zubereitungszeit (Min.)</label>
          <input
            id="prepTime"
            name="prepTime"
            type="number"
            min="1"
            value={values.prepTime}
            onChange={handleChange}
          />
        </div>
      </div>

      <fieldset className="form-group">
        <legend>Zutaten *</legend>
        {values.ingredients.map((ing, index) => (
          <div className="ingredient-row" key={index}>
            <input
              placeholder="Menge"
              value={ing.amount}
              onChange={(e) => handleIngredientChange(index, 'amount', e.target.value)}
              aria-label={`Menge Zutat ${index + 1}`}
            />
            <input
              placeholder="Einheit"
              value={ing.unit}
              onChange={(e) => handleIngredientChange(index, 'unit', e.target.value)}
              aria-label={`Einheit Zutat ${index + 1}`}
            />
            <input
              placeholder="Zutat, z. B. Mehl"
              value={ing.name}
              onChange={(e) => handleIngredientChange(index, 'name', e.target.value)}
              aria-label={`Name Zutat ${index + 1}`}
            />
            <button
              type="button"
              className="btn btn-small"
              onClick={() => removeIngredient(index)}
              disabled={values.ingredients.length === 1}
              title="Zutat entfernen"
            >
              ✕
            </button>
          </div>
        ))}
        <button type="button" className="btn btn-small" onClick={addIngredient}>
          + Zutat hinzufügen
        </button>
      </fieldset>

      <div className="form-group">
        <label htmlFor="instructions">Zubereitung *</label>
        <textarea
          id="instructions"
          name="instructions"
          rows="8"
          value={values.instructions}
          onChange={handleChange}
        />
      </div>

      <button type="submit" className="btn btn-primary" disabled={saving}>
        {saving ? 'Speichern …' : submitLabel}
      </button>
    </form>
  );
}

export default RecipeForm;