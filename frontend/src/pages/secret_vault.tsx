import '../App.css';

interface SecretVaultProps {
  secret: string;
  handleLogout: () => void;
}

export default function SecretVault({ secret, handleLogout }: SecretVaultProps) {
  return (
    <div>
      <h2 className="auth-title">Vault Unlocked</h2>
      <div className="secret-box">
        <span className="secret-label">Secret Text</span>
        {secret}
      </div>
      <button className="auth-button" onClick={handleLogout}>
        Log Out
      </button>
    </div>
  );
}