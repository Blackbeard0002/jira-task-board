// login form - hits /auth/login, backend sets httpOnly cookie
import { useState } from "react";
import { requestCall } from "../utils/request"; // NEW IMPORT: using our custom request wrapper
import styles from "./SimplePages.module.css"; // same css module as project list pages

interface Props {
  onLoginSuccess: () => void;
}

export default function LoginPage({ onLoginSuccess }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loginUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsSubmitting(true);

    try {
      // STEP 1: Real backend login using our helper
      // requestCall automatically adds credentials: "include" and Content-Type headers
      await requestCall("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }), // server needs json body to set session cookie
      });

      // If we reach here, res.ok was true (handled by requestCall throwing on !res.ok)
      onLoginSuccess();
    } catch (err: any) {
      // Simple alert with backend message
      // error message fallback
      alert(err.message || "Login failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.pageWrapper} style={{ maxWidth: "400px", marginTop: "10vh" }}>
      <h1 className={styles.pageTitle}>Log In</h1>
      
      <form onSubmit={loginUser} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <div>
          <label style={{ display: "block", marginBottom: "4px", fontSize: "0.9rem" }}>Email</label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            style={{ width: "100%", padding: "8px", border: "1px solid #d1d5db", borderRadius: "4px", boxSizing: "border-box" }}
            disabled={isSubmitting}
            required
          />
        </div>

        <div>
          <label style={{ display: "block", marginBottom: "4px", fontSize: "0.9rem" }}>Password</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            style={{ width: "100%", padding: "8px", border: "1px solid #d1d5db", borderRadius: "4px", boxSizing: "border-box" }}
            disabled={isSubmitting}
            required
          />
        </div>

        <button 
          type="submit" 
          disabled={isSubmitting}
          style={{ padding: "10px", backgroundColor: "#3b82f6", color: "white", border: "none", borderRadius: "4px", cursor: isSubmitting ? "not-allowed" : "pointer", marginTop: "8px" }}
        >
          {isSubmitting ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}