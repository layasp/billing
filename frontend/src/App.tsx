import { useState, useEffect, type FormEvent } from 'react';
import './App.css';
import SecretVault from './pages/secret_vault.tsx';
import AddSecret from './pages/add_secret.tsx';

const API_URL: string = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface AuthResponse {
  token?: string;
  email?: string;
  message?: string;
}

interface SecretResponse {
  secrets: string[];
  unlockedFor: string;
  message?: string;
}

export default function App() {
  const [isSignup, setIsSignup] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [token, setToken] = useState<string>(localStorage.getItem('token') || '');
  const [secrets, setSecrets] = useState<string[]>([]);
  const [status, setStatus] = useState<string>('');
  const [showAddSecret, setShowAddSecret] = useState<boolean>(false);

  useEffect(() => {
    if (!token) return;

    fetch(`${API_URL}/api/fetchsecrets`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        const data: SecretResponse = await res.json();
        if (!res.ok) throw new Error(data.message || 'Unauthorized');
        setSecrets(data.secrets || []);
      })
      .catch(() => {
        localStorage.removeItem('token');
        setToken('');
        setSecrets([]);
      });
  }, [token]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('');

    if (isSignup && password !== confirmPassword) {
      setStatus('Passwords do not match.');
      return;
    }

    const endpoint = isSignup ? '/api/signup' : '/api/login';

    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data: AuthResponse = await res.json();
      if (!res.ok) {
        setStatus(data.message || 'Something went wrong.');
        return;
      }

      if (isSignup) {
        setStatus('Account created! You can now log in.');
        setIsSignup(false);
        setPassword('');
        setConfirmPassword('');
      } else if (data.token) {
        localStorage.setItem('token', data.token);
        setToken(data.token);
      }
    } catch {
      setStatus('Could not reach the backend server.');
    }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    setToken('');
    setSecrets([]);
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setStatus('');
    setShowAddSecret(false);
  }

  function toggleMode() {
    setIsSignup(!isSignup);
    setStatus('');
    setPassword('');
    setConfirmPassword('');
  }

  // Replace your `if (token)` block with:
  if (token) {
    if (showAddSecret) {
      return (
        <AddSecret
          token={token}
          onSecretAdded={(updatedSecrets) => setSecrets(updatedSecrets)}
          onBack={() => setShowAddSecret(false)}
        />
      );
    }

    return (
      <SecretVault
        secrets={secrets}
        onAddClick={() => setShowAddSecret(true)}
        handleLogout={handleLogout}
      />
    );
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h2 className="auth-title">{isSignup ? 'Signup' : 'Login'}</h2>

        <form className="auth-form" onSubmit={handleSubmit}>
          <input
            className="auth-input"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className="auth-input"
            type="password"
            placeholder={isSignup ? 'Create a password' : 'Enter your password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />
          {isSignup ? (
            <input
              className="auth-input"
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={6}
              required
            />
          ) : (
            <button
              type="button"
              className="forgot-link"
              onClick={() => setStatus('Password reset coming soon.')}
            >
              Forgot password?
            </button>
          )}

          <button className="auth-button" type="submit">
            {isSignup ? 'Signup' : 'Login'}
          </button>
        </form>

        {status && <p className="auth-status">{status}</p>}

        <p className="auth-footer">
          {isSignup ? 'Already have an account?' : "Don't have an account?"}
          <button type="button" className="auth-switch-btn" onClick={toggleMode}>
            {isSignup ? 'Login' : 'Signup'}
          </button>
        </p>
      </div>
    </div>
  );
}