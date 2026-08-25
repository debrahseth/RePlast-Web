import { useState } from "react";
import { signInWithCenterCode } from "../lib/auth";

export function LoginScreen() {
  const [centerCode, setCenterCode] = useState("");
  const [passcode, setPasscode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!centerCode.trim() || !passcode) {
      setError("Enter both your Center Code and Passcode.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const { error: signInError } = await signInWithCenterCode(
      centerCode,
      passcode,
    );

    setIsSubmitting(false);

    if (signInError) {
      setError("Invalid Center Code or Passcode.");
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-icon">🌿</div>
        <h1>RePlast Collection Center</h1>
        <p className="login-subtitle">Sign in with your center's login</p>

        <form onSubmit={handleSubmit}>
          <label className="field-label">Center Code</label>
          <input
            className="field-input"
            value={centerCode}
            onChange={(e) => setCenterCode(e.target.value.toUpperCase())}
            placeholder="RP-CTR-XXXXXX"
            autoCapitalize="characters"
            autoComplete="off"
          />

          <label className="field-label">Passcode</label>
          <input
            className="field-input"
            type="password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="Enter your passcode"
            autoComplete="off"
          />

          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? "Signing in…" : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
