import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerPatient } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

function LoginPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'register') {
        await registerPatient({ name, email, password, phone });
      }

      const { token, user } = await loginUser({ email, password });
      login(token, user);
      navigate(user.role === 'doctor' ? '/doctor' : '/my-appointments');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-layout">
      <div className="intro-panel">
        <p className="eyebrow">CARE, WITHOUT THE WAIT</p>
        <h1>Your next appointment, made simple.</h1>
        <p>Find a specialist, choose a time that works, and manage your visits in one place.</p>
        <div className="intro-stat"><strong>08</strong><span>easy-to-book daily slots</span></div>
      </div>
      <div className="card auth-card">
        <div className="mode-tabs" role="tablist" aria-label="Account options">
          <button className={mode === 'login' ? 'selected' : ''} onClick={() => setMode('login')}>Log in</button>
          <button className={mode === 'register' ? 'selected' : ''} onClick={() => setMode('register')}>Create account</button>
        </div>
        <h2>{mode === 'login' ? 'Welcome back' : 'Join MediSlot'}</h2>
        <p className="muted">{mode === 'login' ? 'Sign in to manage your care.' : 'Create a patient account to book a visit.'}</p>
        <form className="form-stack" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <label>
              Full name
              <input value={name} onChange={(event) => setName(event.target.value)} maxLength={60} required />
              <small className="character-count">{name.length}/60 characters</small>
            </label>
          )}
          <label>
            Email address
            <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          {mode === 'register' && (
            <label>
              Phone <span className="muted">(optional, 10 digits)</span>
              <input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} pattern="[0-9]{10}" />
            </label>
          )}
          <label>
            Password
            <span className="password-field">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                required
              />
              <button type="button" className="text-button" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </span>
          </label>
          {error && <p className="inline-error" role="alert">{error}</p>}
          <button className="button button-primary full-width" disabled={submitting}>
            {submitting ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Register and continue'}
          </button>
        </form>
        <p className="demo-hint">Seeded doctor account: doctor@medislot.test / Doctor123!</p>
      </div>
    </section>
  );
}

export default LoginPage;
