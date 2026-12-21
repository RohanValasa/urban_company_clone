import { useState } from "react";

/**
 * Development only: a seeded test account's login (the server sends one only
 * for test accounts, and never in production), so a tester can sign in as the
 * professional or customer on the other side of a booking.
 */
export default function TestLogin({ login, who = "professional" }) {
  const [copied, setCopied] = useState(false);
  if (!login) return null;
  const copy = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(`${login.email}\t${login.password}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked: the login is on screen anyway.
    }
  };
  return (
    <div className="test-login" onClick={(e) => e.stopPropagation()}>
      <span className="test-login-tag">🧪 Test {who === "professional" ? "" : `${who} `}login</span>
      <code>{login.email}</code>
      <code>{login.password}</code>
      <button type="button" className="link-btn" onClick={copy}>{copied ? "Copied" : "Copy"}</button>
    </div>
  );
}
