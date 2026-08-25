import { useState } from "react";
import { Recycle, Hash, KeyRound, AlertCircle } from "lucide-react";
import { signInWithCenterCode } from "../lib/auth";
import "../css/LoginScreen.css";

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
      <div className="login-eyebrow">
        <Recycle size={14} strokeWidth={2.5} />
        RePlast Network
      </div>

      <div className="login-card">
        <div className="login-stamp">
          <Recycle size={26} strokeWidth={2} />
        </div>
        <h1>Collection Center Login</h1>
        <p className="login-subtitle">Sign in with your center's credentials</p>

        <form onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="center-code">
            Center Code
          </label>
          <div className="field-with-icon">
            <Hash size={16} strokeWidth={2.25} />
            <input
              id="center-code"
              className="field-input"
              value={centerCode}
              onChange={(e) => setCenterCode(e.target.value.toUpperCase())}
              placeholder="RP-CTR-XXXXXX"
              autoCapitalize="characters"
              autoComplete="off"
            />
          </div>

          <label className="field-label" htmlFor="passcode">
            Passcode
          </label>
          <div className="field-with-icon">
            <KeyRound size={16} strokeWidth={2.25} />
            <input
              id="passcode"
              className="field-input"
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter your passcode"
              autoComplete="off"
            />
          </div>

          {error && (
            <p className="error-text">
              <AlertCircle size={14} strokeWidth={2.5} />
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <p className="login-footnote">
          Lost your credentials? Contact the RePlast Administrator.
        </p>
      </div>
    </div>
  );
}
