import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { validateCredentials } from '../validation.js';

function RegisterPage() {
const { user, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordRepeat, setPasswordRepeat] = useState('');
  const [error, setError] = useState('');
  onst [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const errors = validateCredentials(username, password);
    if (password !== passwordRepeat) {
      errors.passwordRepeat = 'the Passwords do not compare';
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      await api.register(username.trim(), password);
      // Nach der Registrierung direkt einloggen
      await login(username.trim(), password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card auth-card">
      <h1>Registrieren</h1>
      {error && <p className="alert alert-error">{error}</p>}
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="username">Benutzername</label>
          <input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            className={fieldErrors.username ? 'invalid' : ''}
          />
          {fieldErrors.username && <p className="field-error">{fieldErrors.username}</p>}
        </div>
        <div className="form-group">
          <label htmlFor="password">Passwort</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            className={fieldErrors.password ? 'invalid' : ''}
          />
          {fieldErrors.password && <p className="field-error">{fieldErrors.password}</p>}
        </div>
        <div className="form-group">
          <label htmlFor="passwordRepeat">Passwort wiederholen</label>
          <input
            id="passwordRepeat"
            type="password"
            value={passwordRepeat}
            onChange={(e) => setPasswordRepeat(e.target.value)}
            autoComplete="new-password"
            className={fieldErrors.passwordRepeat ? 'invalid' : ''}
          />
          {fieldErrors.passwordRepeat && <p className="field-error">{fieldErrors.passwordRepeat}</p>}
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Registrieren …' : 'Registrieren'}
        </button>
      </form>
      <p>
        Bereits registriert? <Link to="/login">Zum Login</Link>
      </p>
    </div>
  );}

export default RegisterPage;