import { useState, useMemo, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { Navbar } from "../components/Navbar";
import { api } from "../services/api";
import { getAuthenticatedRole, getRoleHome } from "../services/auth";

function EyeIcon({ off = false }) {
  return off ? <EyeOff className="password-toggle-icon" aria-hidden="true" /> : <Eye className="password-toggle-icon" aria-hidden="true" />;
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

export function Login({ adminOnly = false, stayOnPage = false }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");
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
    document.title = adminOnly ? "Administrator Sign In | Campus Hub" : "Login | Campus Hub";
  }, [adminOnly, theme]);

  useEffect(() => {
    if (stayOnPage) return;
    const role = getAuthenticatedRole();
    if (adminOnly) {
      if (role === "admin") navigate("/admin", { replace: true });
      return;
    }
    if (role) navigate(getRoleHome(role), { replace: true });
  }, [adminOnly, navigate, stayOnPage]);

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
    if (!email.trim() || !password) {
      setFormError("Enter your email and password to continue.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = adminOnly
        ? await api.adminLogin(email.trim(), password)
        : await api.login(email.trim(), password);
      if (typeof response.token !== "string" || !response.token) {
        throw new Error("Sign-in response did not include a session token.");
      }
      localStorage.setItem("campus-hub-authenticated", "true");
      localStorage.setItem("campus-hub-role", response.user.role);
      localStorage.setItem("campus-hub-user", JSON.stringify(response.user));
      localStorage.setItem("campus-hub-token", response.token);
      navigate(adminOnly ? "/admin" : response.redirectTo || getRoleHome(response.user.role), {
        replace: true,
      });
    } catch (error) {
      if (error.status === 401) {
        setFormError(
          adminOnly
            ? "Those administrator details do not match."
            : "Those login details do not match. Check them or sign up.",
        );
      } else {
        setFormError(error.message || "Unable to connect to the sign-in service.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleForgotPassword(e) {
    e.preventDefault();
    setFormError("");
    setNotice("Password reset is not available yet. Contact your campus administrator for help.");
  }

  async function setUserDetails(e) {
    e?.preventDefault();
    setFormError("");
    setNotice("");
    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !username.trim() ||
      !signupEmail.trim() ||
      !phone.trim() ||
      !department.trim() ||
      !createPass
    ) {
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
      department: department.trim(),
      password: createPass,
    };
    try {
      await api.signup(signupPayload);
    } catch (error) {
      setFormError(error.message || "Unable to connect to the sign-up service.");
      return;
    }
    setEmail(signupEmail.trim());
    setPassword(createPass);
    setNotice("Account created. Log in with your new details.");
    setMode("login");
  }

  return (
    <>
      <Navbar
        mode={adminOnly ? undefined : mode}
        onNavigate={adminOnly ? undefined : setMode}
        hideNotifications
        theme={theme}
        onToggleTheme={() => setTheme((value) => (value === "dark" ? "light" : "dark"))}
      />

      <section className={`content ${mode === "signup" ? "signup-mode" : ""} ${adminOnly ? "admin-login-page" : ""}`}>
        <div className="container">
          {mode === "login" && (
            <div className="login" id="login">
              <h1>{adminOnly ? "Administrator Sign In" : "Welcome Back"}</h1>
              <p className="eyebrow">
                {adminOnly ? "Restricted campus administration portal" : "Log in to continue"}
              </p>
              {adminOnly && (
                <p className="admin-login-note">
                  Use an active administrator account. Student and club accounts cannot access this portal.
                </p>
              )}
              <form className="login-form" onSubmit={loginUser}>
                <label htmlFor="login-email">Email</label>
                <input
                  type="email"
                  placeholder="Email"
                  className="email"
                  id="login-email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <label htmlFor="login-pass">Password</label>
                <div className="Pass">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    className="pass"
                    id="login-pass"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button type="button" className="password-toggle" aria-label="Toggle password visibility" onClick={() => setShowPassword((s) => !s)}>
                    <EyeIcon off={showPassword} />
                  </button>
                </div>
                <button className="btn" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Signing in..." : adminOnly ? "Sign in as admin" : "Login"}
                </button>
              </form>
              {formError && <p className="form-feedback form-feedback-error" role="alert">{formError}</p>}
              {notice && <p className="form-feedback form-feedback-success" role="status">{notice}</p>}
              {adminOnly ? (
                <p className="login-switch">
                  Need a student or club account? <Link to="/login">Go to regular login</Link>
                </p>
              ) : (
                <>
                  <p><a href="#forgot-password" className="fpass" onClick={handleForgotPassword}>Forgot password?</a></p>
                  <p>
                    Don't have an account?
                    <a href="#signup" className="sign signup-link" onClick={(e) => { e.preventDefault(); setMode("signup"); }}>Sign up</a>
                  </p>
                  <p className="login-switch">
                    <Link to="/admin/login">Administrator sign-in</Link>
                  </p>
                </>
              )}
            </div>
          )}

          {mode === "signup" && (
            <div className="signup" id="signup">
              <h1>Create Account</h1>
              <p className="eyebrow">Join in a few steps</p>
              <form className="signup-form" onSubmit={setUserDetails}>
              <div className="name">
                <input id="first-name" type="text" placeholder="First Name" className="email" autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                <input id="last-name" type="text" placeholder="Last Name" className="email" autoComplete="family-name" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
              </div>
              <input id="username" type="text" placeholder="Username" className="email" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
              <input id="signup-email" type="email" placeholder="Email" className="email" autoComplete="email" value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)} required />
              <input id="phone" type="tel" placeholder="Phone Number" className="email" autoComplete="tel" maxLength={32} value={phone} onChange={(e) => setPhone(e.target.value)} required />
              <input id="department" type="text" placeholder="Department" className="email" autoComplete="organization-title" maxLength={120} value={department} onChange={(e) => setDepartment(e.target.value)} required />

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
              <button className="btn" type="submit">Sign Up</button>
              </form>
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
