import React, { useState } from 'react';
import { Lock, X, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { verifyFounderPassword } from '../utils/founderAuth';

interface FounderLoginModalProps {
  onSuccess: () => void;
  onClose: () => void;
}

export const FounderLoginModal: React.FC<FounderLoginModalProps> = ({
  onSuccess,
  onClose,
}) => {
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Please enter your Founder password.');
      return;
    }
    setChecking(true);
    setError(null);
    const ok = await verifyFounderPassword(password);
    setChecking(false);
    if (!ok) {
      setError('Wrong password. This section is only for Satish (Founder).');
      return;
    }
    onSuccess();
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card login-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="modal-title-row">
            <div className="icon-pill aqua">
              <Lock size={18} />
            </div>
            <div>
              <h2>Founder Access Only</h2>
              <p>Enter Satish&apos;s password to view Coach Inputs &amp; organizer controls.</p>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close login modal">
            <X size={18} />
          </button>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Founder Password</span>
            <div className="pw-input-wrap">
              <input
                type={showPw ? 'text' : 'password'}
                autoFocus
                placeholder="Enter password..."
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
              />
              <button
                type="button"
                className="pw-toggle-btn"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          {error && <div className="notice-banner error">{error}</div>}

          <div className="modal-foot">
            <button type="button" className="btn secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn primary" disabled={checking}>
              <ShieldCheck size={16} />
              {checking ? 'Checking...' : 'Unlock Founder View'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
