import { useState, useEffect, type FormEvent } from 'react';

const API_URL: string = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface AuthResponse {
  token?: string;
  email?: string;
  message?: string;
}

interface SecretResponse {
  secret: string;
  unlockedFor: string;
  message?: string;
}

export default function App() {
  const [isSignup, setIsSignup] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [token, setToken] = useState<string>(localStorage.getItem('token') || '');
  const [secret, setSecret] = useState<string>('');
  const [status, setStatus] = useState<string>('');

  // Whenever we have a token, ask the backend for the secret text
  useEffect(() => {
    if (!token) return;

    fetch(`${API_URL}/api/secret`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        const data: SecretResponse = await res.json();
        if (!res.ok) throw new Error(data.message || 'Unauthorized');
        setSecret(data.secret);
      })
      .catch(() => {
        localStorage.removeItem('token');
        setToken('');
        setSecret('');
      });
  }, [token]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('');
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
        setStatus('Account created! Switch to Log In.');
        setIsSignup(false);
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
    setSecret('');
    setEmail('');
    setPassword('');
  }

  if (token && secret) {
    return (
      <div style={{ maxWidth: 400, margin: '80px auto', fontFamily: 'sans-serif' }}>
        <h2>Vault Unlocked</h2>
        <p style={{ padding: 16, background: '#f0fdf4', border: '1px solid #86efac' }}>
          <strong>Secret Text:</strong> {secret}
        </p>
        <button onClick={handleLogout}>Log Out</button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 400, margin: '80px auto', fontFamily: 'sans-serif' }}>
      <h2>{isSignup ? 'Create Account' : 'Log In'}</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password (min 6 chars)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">{isSignup ? 'Sign Up' : 'Log In'}</button>
      </form>
      {status && <p>{status}</p>}
      <button
        style={{ marginTop: 12 }}
        onClick={() => {
          setIsSignup(!isSignup);
          setStatus('');
        }}
      >
        {isSignup ? 'Already have an account? Log In' : 'Need an account? Sign Up'}
      </button>
    </div>
  );
}