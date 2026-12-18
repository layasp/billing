import '../App.css';

interface SecretVaultProps {
  secrets: string[];
  onAddClick: () => void;
  handleLogout: () => void;
}

export default function SecretVault({
  secrets,
  onAddClick,
  handleLogout,
}: SecretVaultProps) {
  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h2 className="auth-title">Vault Unlocked</h2>
        <div className="secret-box">
          <span className="secret-label">Secret Text</span>
          {secrets.length > 0 ? (
            secrets.map((item, idx) => <p key={idx}>{item}</p>)
          ) : (
            <p>No secrets found for this account.</p>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button className="auth-button" onClick={onAddClick}>
            + Add New Secret
          </button>
          <button
            className="auth-button"
            style={{ backgroundColor: '#dfd4c5', color: '#3a2f26' }}
            onClick={handleLogout}
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}