import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { Navbar } from "../components/Navbar";
import { findLoginAccount } from "../data/login";
import { api } from "../services/api";

const ACCOUNT_STORAGE_KEY = "campus-hub-account";
const DEFAULT_ACCOUNT = {
  firstName: "Tejan",
  lastName: "Sharma",
  username: "tejan.sharma",
  email: "tejan.sharma@campus.edu",
  phone: "+91 98765 43210",
  password: "Campus@123",
};

function EyeIcon({ off = false }) {
  return off ? <EyeOff className="password-toggle-icon" aria-hidden="true" /> : <Eye className="password-toggle-icon" aria-hidden="true" />;
}

function getSavedAccount() {
  const raw = localStorage.getItem(ACCOUNT_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    localStorage.removeItem(ACCOUNT_STORAGE_KEY);
    return null;
  }
}

function StatusIcon({ valid }) {
  return valid ? (
    <svg className="status-icon" width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="8" fill="#11b981" />
      <path d="M4.5 8.3 7 10.7 11.6 5.7" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg className="status-icon" width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="8" fill="#ff5c8a" />
      <path d="M5.2 5.2 10.8 10.8M10.8 5.2 5.2 10.8" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [createPass, setCreatePass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showCreatePass, setShowCreatePass] = useState(false);
  const [showParameters, setShowParameters] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    document.title = "Login | Campus Hub";
  }, [theme]);
  const passwordChecks = useMemo(() => ({
    length: createPass.length >= 8,
    lowercase: /[a-z]/.test(createPass),
    uppercase: /[A-Z]/.test(createPass),
    number: /[0-9]/.test(createPass),
    special: /[^A-Za-z0-9]/.test(createPass),
  }), [createPass]);

  async function loginUser(e) {
    e?.preventDefault();
    setFormError("");
    setNotice("");
    const savedAccount = getSavedAccount();
    const account = savedAccount || DEFAULT_ACCOUNT;
    if (!email.trim() || !password) {
      setFormError("Enter your email and password to continue.");
      return;
    }

    try {
      const response = await api.login(email.trim(), password);
      localStorage.setItem("campus-hub-authenticated", "true");
      localStorage.setItem("campus-hub-role", response.user.role);
      localStorage.setItem("campus-hub-user", JSON.stringify(response.user));
      navigate(response.redirectTo || "/");
      return;
    } catch (error) {
      if (error.status === 401) {
        setFormError("Those login details do not match. Try the demo account or sign up.");
        return;
      }
      // Fallback to local demo accounts if backend server is offline
    }

    const configuredAccount = findLoginAccount(email, password);
    const savedAccountMatches = email.trim().toLowerCase() === account.email.toLowerCase() && password === account.password;
    if (!configuredAccount && !savedAccountMatches) {
      setFormError("Those login details do not match. Try the demo account or sign up.");
      return;
    }
    localStorage.setItem("campus-hub-authenticated", "true");
    const role = configuredAccount?.role || "student";
    localStorage.setItem("campus-hub-role", role);
    localStorage.setItem("campus-hub-user", JSON.stringify({ email: email.trim(), role }));
    navigate(configuredAccount?.redirectTo || "/");
  }

  function handleForgotPassword(e) {
    e.preventDefault();
    setFormError("");
    setNotice("For this demo, use the account created during signup or the demo credentials below.");
  }

  async function setUserDetails(e) {
    e?.preventDefault();
    setFormError("");
    setNotice("");
    if (!firstName.trim() || !lastName.trim() || !username.trim() || !signupEmail.trim() || !createPass) {
      setFormError("Complete all required fields before creating your account.");
      return;
    }
    if (!Object.values(passwordChecks).every(Boolean)) {
      setFormError("Choose a password that meets all the requirements.");
      return;
    }
    if (createPass !== confirmPass) {
      setFormError("The passwords do not match.");
      return;
    }
    const signupPayload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: username.trim(),
      email: signupEmail.trim(),
      phone: phone.trim(),
      password: createPass,
    };
    try {
      await api.signup(signupPayload);
    } catch (error) {
      if (error.status === 409 || error.status === 400) {
        setFormError(error.message);
        return;
      }
      // Continue with local fallback if backend is offline
    }
    localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(signupPayload));
    setEmail(signupEmail.trim());
    setPassword(createPass);
    setNotice("Account created. Log in with your new details.");
    setMode("login");
  }

  return (
    <>
      <Navbar
        mode={mode}
        onNavigate={setMode}
        theme={theme}
        onToggleTheme={() => setTheme((value) => (value === "dark" ? "light" : "dark"))}
      />

      <section className={`content ${mode === "signup" ? "signup-mode" : ""}`}>
        <div className="container">
          {mode === "login" && (
            <div className="login" id="login">
              <h1>Welcome Back</h1>
              <p className="eyebrow">Log in to continue</p>
              <input
                type="email"
                placeholder="Email"
                className="email"
                id="login-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <div className="Pass">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  className="pass"
                  id="login-pass"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button type="button" className="password-toggle" aria-label="Toggle password visibility" onClick={() => setShowPassword((s) => !s)}>
                  <EyeIcon off={showPassword} />
                </button>
              </div>
              <button className="btn" onClick={loginUser}>Login</button>
              {formError && <p className="form-feedback form-feedback-error" role="alert">{formError}</p>}
              {notice && <p className="form-feedback form-feedback-success" role="status">{notice}</p>}
              <div className="login-demo-hint">
                <strong>Demo accounts</strong>
                <span>Student: tejan.sharma@campus.edu / Campus@123</span>
                <span>Admin: alex.admin@campus.edu / Admin@123</span>
                <span>Club: rohan.techclub@campus.edu / Club@123</span>
              </div>
              <p><a href="#forgot-password" className="fpass" onClick={handleForgotPassword}>Forgot password?</a></p>
              <p>
                Don't have an account?
                <a href="#signup" className="sign signup-link" onClick={(e) => { e.preventDefault(); setMode("signup"); }}>Sign up</a>
              </p>
            </div>
          )}

          {mode === "signup" && (
            <div className="signup" id="signup">
              <h1>Create Account</h1>
              <p className="eyebrow">Join in a few steps</p>
              <div className="name">
                <input id="first-name" type="text" placeholder="First Name" className="email" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                <input id="last-name" type="text" placeholder="Last Name" className="email" value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </div>
              <input id="username" type="text" placeholder="Username" className="email" value={username} onChange={(e) => setUsername(e.target.value)} />
              <input id="signup-email" type="email" placeholder="Email" className="email" value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)} />
              <input id="phone" type="text" placeholder="Phone Number" className="email" value={phone} onChange={(e) => setPhone(e.target.value)} />

              <div className="Pass">
                <input
                  type={showCreatePass ? "text" : "password"}
                  placeholder="Create Password"
                  className="pass"
                  id="create-pass"
                  value={createPass}
                  onChange={(e) => setCreatePass(e.target.value)}
                  onFocus={() => setShowParameters(true)}
                  onBlur={() => setShowParameters(false)}
                />
                <button type="button" className="password-toggle" aria-label="Toggle password visibility" onClick={() => setShowCreatePass((s) => !s)}>
                  <EyeIcon off={showCreatePass} />
                </button>
              </div>

              <div id="paramters" className={`parameters ${showParameters ? "" : "is-hidden"}`}>
                <p id="length">
                  <StatusIcon valid={passwordChecks.length} />
                  <span className={passwordChecks.length ? "is-valid" : "is-invalid"}>Should be at least 8 characters long.</span>
                </p>
                <p id="lowercase">
                  <StatusIcon valid={passwordChecks.lowercase} />
                  <span className={passwordChecks.lowercase ? "is-valid" : "is-invalid"}>Should contain at least one lowercase letter.</span>
                </p>
                <p id="uppercase">
                  <StatusIcon valid={passwordChecks.uppercase} />
                  <span className={passwordChecks.uppercase ? "is-valid" : "is-invalid"}>Should contain at least one uppercase letter.</span>
                </p>
                <p id="number">
                  <StatusIcon valid={passwordChecks.number} />
                  <span className={passwordChecks.number ? "is-valid" : "is-invalid"}>Should contain at least one number.</span>
                </p>
                <p id="special">
                  <StatusIcon valid={passwordChecks.special} />
                  <span className={passwordChecks.special ? "is-valid" : "is-invalid"}>Should contain at least one special character.</span>
                </p>
              </div>

              <input
                type="password"
                placeholder="Confirm Password"
                className="pass"
                onFocus={() => setShowMessage(true)}
                onBlur={() => setShowMessage(false)}
                id="confirm-pass"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
              />

              {showMessage && (
                <div id="confirm-message" className="parameters">
                  <p>
                    <StatusIcon valid={Boolean(createPass && confirmPass && createPass === confirmPass)} />
                    <span className={createPass && confirmPass && createPass === confirmPass ? "is-valid" : "is-invalid"}>
                      {createPass && confirmPass && createPass === confirmPass ? "Passwords match." : "Passwords do not match."}
                    </span>
                  </p>
                </div>
              )}

              {formError && <p className="form-feedback form-feedback-error" role="alert">{formError}</p>}
              <button className="btn" onClick={setUserDetails}>Sign Up</button>
              <p>
                Already have an account?
                <a href="#login" className="sign login-link" onClick={(e) => { e.preventDefault(); setMode("login"); }}>Login</a>
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default Login;
