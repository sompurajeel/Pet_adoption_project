import { useState } from "react";
import { errMsg } from "../api.js";
import { useAuth } from "../auth.jsx";
import { Field, useToast } from "../components/ui.jsx";
import { Link, go } from "../router.jsx";
import {
  validateAddress,
  validateEmail,
  validateLoginPassword,
  validateName,
  validateNewPassword,
  validatePhone,
} from "./validation.js";

/** Tracks values, "touched" state and validation errors for a form. */
function useForm(initial, rules) {
  const [values, setValues] = useState(initial);
  const [touched, setTouched] = useState({});

  const errors = Object.fromEntries(Object.entries(rules).map(([k, fn]) => [k, fn(values[k], values)]));
  const visible = (k) => (touched[k] ? errors[k] : "");
  const bind = (k) => ({
    value: values[k],
    onChange: (e) => setValues((v) => ({ ...v, [k]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [k]: true })),
    "aria-invalid": Boolean(visible(k)),
  });
  const touchAll = () => setTouched(Object.fromEntries(Object.keys(rules).map((k) => [k, true])));
  const isValid = Object.values(errors).every((e) => !e);

  return { values, errors, visible, bind, touchAll, isValid };
}

export function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const form = useForm(
    { email: "", password: "" },
    { email: validateEmail, password: validateLoginPassword },
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    form.touchAll();
    if (!form.isValid) return;
    setBusy(true);
    try {
      const user = await login(form.values.email.trim(), form.values.password);
      toast(`Welcome back, ${user.name}.`);
      go(user.role === "ADMIN" ? "/admin" : "/pets");
    } catch (err) {
      setError(errMsg(err, "Could not log in. Check your email and password."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth">
      <h1>Log in</h1>
      <form onSubmit={submit} noValidate>
        <Field label="Email" error={form.visible("email")}>
          <input type="email" autoComplete="email" {...form.bind("email")} />
        </Field>
        <Field label="Password" error={form.visible("password")}>
          <input type="password" autoComplete="current-password" {...form.bind("password")} />
        </Field>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn primary block" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
      </form>
      <p className="muted">
        New here? <Link to="/register" className="text-link">Create an account</Link>
      </p>
    </section>
  );
}

export function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const form = useForm(
    { name: "", email: "", phone: "", address: "", password: "", confirm: "" },
    {
      name: validateName,
      email: validateEmail,
      phone: validatePhone,
      address: validateAddress,
      password: validateNewPassword,
      confirm: (v, all) => (!v ? "Please confirm your password." : v !== all.password ? "Passwords do not match." : ""),
    },
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    form.touchAll();
    if (!form.isValid) return;
    setBusy(true);
    try {
      const { name, email, phone, address, password } = form.values;
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        password,
      });
      toast(`Welcome, ${user.name}. Your account is ready.`);
      go("/pets");
    } catch (err) {
      setError(errMsg(err, "Could not create the account. This email may already be registered."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth auth-register">
      <div className="register-story">
        <span className="hero-eyebrow"><span aria-hidden="true">♥</span> YOUR NEXT CHAPTER STARTS HERE</span>
        <h1>Make room for a little more <span>love.</span></h1>
        <p>Join our adoption community and meet the companion who’s been waiting for you.</p>
        <div className="register-pets" aria-hidden="true">
          <figure><img src="/images/buddy.jpg" alt="" /><figcaption>New friends</figcaption></figure>
          <figure><img src="/images/milo.jpg" alt="" /><figcaption>Real stories</figcaption></figure>
          <figure><img src="/images/rocky.jpg" alt="" /><figcaption>Forever homes</figcaption></figure>
          <span className="register-heart">♥</span>
        </div>
        <p className="register-note"><span aria-hidden="true">✦</span> One account brings you closer to your new best friend.</p>
      </div>
      <div className="register-card">
        <div className="register-card-head">
          <span className="eyebrow">LET’S GET STARTED</span>
          <h2>Create your account</h2>
          <p className="muted">A few details, then the fun part: finding your match.</p>
        </div>
        <form onSubmit={submit} noValidate>
        <Field label="Full name" error={form.visible("name")}>
          <input autoComplete="name" maxLength={60} {...form.bind("name")} />
        </Field>
        <Field label="Email" error={form.visible("email")}>
          <input type="email" autoComplete="email" {...form.bind("email")} />
        </Field>
        <Field label="Phone" error={form.visible("phone")}>
          <input type="tel" autoComplete="tel" placeholder="e.g. 9876543210" {...form.bind("phone")} />
        </Field>
        <Field label="Address (optional)" error={form.visible("address")}>
          <input autoComplete="street-address" maxLength={200} {...form.bind("address")} />
        </Field>
        <Field
          label="Password"
          hint="8+ characters with upper and lower case letters, a number and a special character."
          error={form.visible("password")}
        >
          <input type="password" autoComplete="new-password" {...form.bind("password")} />
        </Field>
        <Field label="Confirm password" error={form.visible("confirm")}>
          <input type="password" autoComplete="new-password" {...form.bind("confirm")} />
        </Field>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn primary block" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
        </form>
        <p className="muted register-login">
        Already have an account? <Link to="/login" className="text-link">Log in</Link>
        </p>
      </div>
    </section>
  );
}
