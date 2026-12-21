import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { validateRecipe } from '../validation.js';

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

function FieldError({ message }) {
  if (!message) return null;
  return <p className="field-error">{message}</p>;
}

function RecipeForm({ initialValues = emptyRecipe, onSubmit, submitLabel }) {
  const [values, setValues] = useState(initialValues);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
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

    const validationErrors = validateRecipe(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setError('Bitte die markierten Felder korrigieren.');
      return;
    }

    setSaving(true);
    try {
      await onSubmit(values);
    } catch (err) {
      // Fehler vom Server (z. B. Validierung im Backend) anzeigen
      setError(err.message);
      setErrors(err.fields || {});
      setSaving(false);
    }
  }

  function inputClass(field) {
    return errors[field] ? 'invalid' : '';
  }

  return (
    <form className="card recipe-form" onSubmit={handleSubmit} noValidate>
      {error && <p className="alert alert-error">{error}</p>}

      <div className="form-group">
        <label htmlFor="title">Titel *</label>
        <input
          id="title"
          name="title"
          className={inputClass('title')}
          value={values.title}
          onChange={handleChange}
        />
        <FieldError message={errors.title} />
      </div>

      <div className="form-group">
        <label htmlFor="description">Kurzbeschreibung</label>
        <input
          id="description"
          name="description"
          className={inputClass('description')}
          value={values.description}
          onChange={handleChange}
        />
        <FieldError message={errors.description} />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="category">Kategorie *</label>
            <select
            id="category"
            name="category"
            className={inputClass('category')}
            value={values.category}
            onChange={handleChange}
            >
            <option value="">Bitte wählen</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <FieldError message={errors.category} />
        </div>

        <div className="form-group">
          <label htmlFor="servings">Portionen</label>
          <input
            id="servings"
            name="servings"
            type="number"
            min="1"
            className={inputClass('servings')}
            value={values.servings}
            onChange={handleChange}
          />
          <FieldError message={errors.servings} />
        </div>

        <div className="form-group">
          <label htmlFor="prepTime">Zubereitungszeit (Min.)</label>
          <input
            id="prepTime"
            name="prepTime"
            type="number"
            min="1"
            className={inputClass('prepTime')}
            value={values.prepTime}
            onChange={handleChange}
          />
          <FieldError message={errors.prepTime} />
        </div>
      </div>

      <fieldset className={`form-group ${inputClass('ingredients')}`}>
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
        <FieldError message={errors.ingredients} />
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
          className={inputClass('instructions')}
          value={values.instructions}
          onChange={handleChange}
        />
        <FieldError message={errors.instructions} />
      </div>

      <button type="submit" className="btn btn-primary" disabled={saving}>
        {saving ? 'Speichern …' : submitLabel}
      </button>
    </form>
  );
}

export default RecipeForm;