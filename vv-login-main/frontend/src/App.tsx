import { useEffect, useState, type FormEvent } from "react";
import { login, requireUser, signup, updateProfile } from "./api";
import type {
  LoginBody,
  PublicUser,
  SignupBody,
  UpdateProfileBody,
} from "../../shared/types";

const USER_STORAGE_KEY = "vvUser";

type AuthMode = "login" | "signup";
type Message = { text: string; success: boolean } | null;

function isPublicUser(value: unknown): value is PublicUser {
  if (typeof value !== "object" || value === null) return false;
  const user = value as Record<string, unknown>;
  return (
    typeof user.id === "string" &&
    typeof user.name === "string" &&
    typeof user.email === "string" &&
    typeof user.dept === "string"
  );
}

function getStoredUser(): PublicUser | null {
  const saved = localStorage.getItem(USER_STORAGE_KEY);
  if (!saved) return null;

  try {
    const parsed: unknown = JSON.parse(saved);
    return isPublicUser(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function getErrorMessage(error: unknown): string {
  if (error instanceof TypeError) {
    return "Cannot reach the server. Is it running?";
  }
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

export default function App() {
  const [user, setUser] = useState<PublicUser | null>(getStoredUser);
  const [mode, setMode] = useState<AuthMode>("login");
  const [message, setMessage] = useState<Message>(null);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [profileMessage, setProfileMessage] = useState<Message>(null);
  const [profileBusy, setProfileBusy] = useState(false);

  useEffect(() => {
    const isDashboard = window.location.pathname === "/dashboard";
    if (isDashboard && !user) {
      localStorage.removeItem(USER_STORAGE_KEY);
      window.location.replace("/");
    } else if (!isDashboard && user) {
      window.location.replace("/dashboard");
    }
  }, [user]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data: LoginBody = {
      email: String(form.get("email") || ""),
      password: String(form.get("password") || ""),
    };

    setBusy(true);
    setMessage(null);
    try {
      const loggedInUser = requireUser(await login(data));
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(loggedInUser));
      setUser(loggedInUser);
      window.location.assign("/dashboard");
    } catch (error) {
      setMessage({ text: getErrorMessage(error), success: false });
    } finally {
      setBusy(false);
    }
  }

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const data: SignupBody = {
      name: String(form.get("name") || ""),
      dept: String(form.get("dept") || ""),
      email: String(form.get("email") || ""),
      password: String(form.get("password") || ""),
    };

    setBusy(true);
    setMessage(null);
    try {
      const result = await signup(data);
      setMessage({ text: result.message, success: true });
      formElement.reset();
      window.setTimeout(() => {
        setMode("login");
        setMessage({ text: "Account created. Please login.", success: true });
      }, 1500);
    } catch (error) {
      setMessage({ text: getErrorMessage(error), success: false });
    } finally {
      setBusy(false);
    }
  }

  async function handleProfileSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;

    const form = new FormData(event.currentTarget);
    const data: UpdateProfileBody = {
      id: user.id,
      name: String(form.get("name") || ""),
      email: String(form.get("email") || ""),
      dept: String(form.get("dept") || ""),
      currentPassword: String(form.get("currentPassword") || ""),
      newPassword: String(form.get("newPassword") || ""),
    };

    setProfileBusy(true);
    setProfileMessage(null);
    try {
      const updatedUser = requireUser(await updateProfile(data));
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
      setUser(updatedUser);
      setEditing(false);
    } catch (error) {
      setProfileMessage({ text: getErrorMessage(error), success: false });
    } finally {
      setProfileBusy(false);
    }
  }

  function logout() {
    localStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
    window.location.assign("/");
  }

  if (window.location.pathname === "/dashboard" && user) {
    return (
      <main className="card dashboard-card">
        <header className="dashboard-header">
          <h1>Dashboard</h1>
          <div className="dashboard-actions">
            <button
              className="icon-btn"
              type="button"
              aria-label="Edit profile"
              title="Edit profile"
              onClick={() => {
                setProfileMessage(null);
                setEditing(true);
              }}
            >
              <EditIcon />
            </button>
            <button
              className="icon-btn logout-icon"
              type="button"
              aria-label="Logout"
              title="Logout"
              onClick={logout}
            >
              <LogoutIcon />
            </button>
          </div>
        </header>
        <p className="welcome">Hello, <strong>{user.name}</strong> 👋</p>
        <p>You are logged in as <span>{user.email}</span></p>
        <p>Dept: <strong>{user.dept || "Not set"}</strong></p>

        {editing && (
          <div className="dialog-backdrop">
            <section
              className="edit-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="editTitle"
            >
              <form onSubmit={handleProfileSave}>
                <h2 id="editTitle">Edit profile</h2>
                <label htmlFor="editName">Name</label>
                <input id="editName" name="name" type="text" defaultValue={user.name} required />
                <label htmlFor="editEmail">Email</label>
                <input id="editEmail" name="email" type="email" defaultValue={user.email} required />
                <label htmlFor="editDept">Department</label>
                <input id="editDept" name="dept" type="text" defaultValue={user.dept} required />
                <label htmlFor="currentPassword">Current password</label>
                <input
                  id="currentPassword"
                  name="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  required
                />
                <label htmlFor="newPassword">
                  New password <span className="optional">(optional)</span>
                </label>
                <input
                  id="newPassword"
                  name="newPassword"
                  type="password"
                  minLength={6}
                  autoComplete="new-password"
                />
                {profileMessage && (
                  <p className={profileMessage.success ? "success" : "error"} role="status">
                    {profileMessage.text}
                  </p>
                )}
                <div className="dialog-actions">
                  <button
                    className="btn secondary-btn"
                    type="button"
                    onClick={() => setEditing(false)}
                  >
                    Cancel
                  </button>
                  <button className="btn" type="submit" disabled={profileBusy}>
                    {profileBusy ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </main>
    );
  }

  return (
    <main className="card">
      <h1>VV Login</h1>
      <div className="tabs" role="tablist" aria-label="Account access">
        <button
          id="loginTab"
          className={`tab${mode === "login" ? " active" : ""}`}
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          onClick={() => {
            setMode("login");
            setMessage(null);
          }}
        >
          Login
        </button>
        <button
          id="signupTab"
          className={`tab${mode === "signup" ? " active" : ""}`}
          type="button"
          role="tab"
          aria-selected={mode === "signup"}
          onClick={() => {
            setMode("signup");
            setMessage(null);
          }}
        >
          Sign Up
        </button>
      </div>

      {mode === "login" ? (
        <form onSubmit={handleLogin}>
          <label htmlFor="loginEmail">Email</label>
          <input
            id="loginEmail"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
          <label htmlFor="loginPassword">Password</label>
          <input
            id="loginPassword"
            name="password"
            type="password"
            placeholder="Your password"
            autoComplete="current-password"
            required
          />
          <button className="btn" type="submit" disabled={busy}>
            {busy ? "Logging in..." : "Login"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleSignup}>
          <label htmlFor="signupName">Full Name</label>
          <input id="signupName" name="name" type="text" placeholder="Your name" required />
          <label htmlFor="signupDept">Dept</label>
          <input id="signupDept" name="dept" type="text" placeholder="e.g. CSE" required />
          <label htmlFor="signupEmail">Email</label>
          <input
            id="signupEmail"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
          <label htmlFor="signupPassword">Password</label>
          <input
            id="signupPassword"
            name="password"
            type="password"
            placeholder="At least 6 characters"
            minLength={6}
            autoComplete="new-password"
            required
          />
          <button className="btn" type="submit" disabled={busy}>
            {busy ? "Creating account..." : "Create Account"}
          </button>
        </form>
      )}

      {message && (
        <p className={message.success ? "success" : "error"} role="status" aria-live="polite">
          {message.text}
        </p>
      )}
    </main>
  );
}

function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10 17l5-5-5-5" />
      <path d="M15 12H3" />
      <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
    </svg>
  );
}
