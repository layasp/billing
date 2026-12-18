import { useState, type FormEvent } from 'react';
import '../App.css';

const API_URL: string = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface AddSecretProps {
  token: string;
  onSecretAdded: (updatedSecrets: string[]) => void;
  onBack: () => void;
}

interface AddSecretResponse {
  secrets?: string[];
  message?: string;
}

export default function AddSecret({ token, onSecretAdded, onBack }: AddSecretProps) {
  const [newSecret, setNewSecret] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('');

    if (!newSecret.trim()) {
      setStatus('Please enter a secret before saving.');
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch(`${API_URL}/api/addsecret`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ secret: newSecret.trim() }),
      });

      const data: AddSecretResponse = await res.json();
      if (!res.ok) {
        setStatus(data.message || 'Could not save secret.');
        return;
      }

      setNewSecret('');
      if (data.secrets) {
        onSecretAdded(data.secrets);
      }
      onBack();
    } catch {
      setStatus('Could not reach the backend server.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h2 className="auth-title">Add a Secret</h2>

        <form className="auth-form" onSubmit={handleSave}>
          <textarea
            className="auth-input"
            style={{ height: '110px', padding: '12px 16px', resize: 'vertical' }}
            placeholder="Write your secret note here..."
            value={newSecret}
            onChange={(e) => setNewSecret(e.target.value)}
            required
          />

          <button className="auth-button" type="submit" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Secret'}
          </button>
        </form>

        {status && <p className="auth-status">{status}</p>}

        <p className="auth-footer">
          <button type="button" className="auth-switch-btn" onClick={onBack}>
            Back to Vault
          </button>
        </p>
      </div>
    </div>
  );
}