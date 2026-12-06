import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useSession } from "../stores/sessionStore";
import { isDemo, request, errorMessage } from "../services/api";
import { safeNext } from "../utils/commerce";
import { Field, FormMessage, DemoNotice } from "../components/UI";
import Icon from "../components/Icon";
import { Brand } from "../components/Header";
export default function Auth({ kind = "login", admin = false }) {
  const session = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [visible, setVisible] = useState(false);
  const register = kind === "register";
  const forgot = kind === "forgot";
  const reset = kind === "reset";
  const title = admin
    ? "The restaurant, at your fingertips."
    : register
      ? "A place at our table."
      : forgot
        ? "Let’s get you back in."
        : reset
          ? "A fresh start."
          : "Welcome back to the republic.";
  async function submit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    if (data.password && data.confirm && data.password !== data.confirm) {
      setError("Those passwords do not match.");
      return;
    }
    if (isDemo) {
      setError(
        "Real accounts are not connected yet. Use the clearly labelled demo access below to explore.",
      );
      return;
    }
    setBusy(true);
    try {
      if (forgot) {
        await request("auth/password-reset/", { method: "POST", body: data });
        setMessage(
          "If that email belongs to an account, reset instructions will be sent.",
        );
        return;
      }
      if (reset) {
        await request("auth/password-reset/confirm/", {
          method: "POST",
          body: { ...data, token: params.get("token"), uid: params.get("uid") },
        });
        setMessage("Password updated. You can now sign in.");
        return;
      }
      await request(`auth/${register ? "register" : "login"}/`, {
        method: "POST",
        body: data,
      });
      const user = await request("auth/me/");
      session.setUser(user);
      if (admin && !["admin", "staff"].includes(user.role)) {
        navigate("/admin/unauthorized");
        return;
      }
      navigate(
        admin
          ? location.state?.next || "/admin/dashboard"
          : safeNext(params.get("next")),
      );
    } catch (issue) {
      setError(errorMessage(issue));
    } finally {
      setBusy(false);
    }
  }
  function demo(role) {
    session.enterDemo(role);
    navigate(admin ? "/admin/dashboard" : safeNext(params.get("next")));
  }
  return (
    <section className={`auth-page ${admin ? "admin-auth" : ""}`}>
      <div className="auth-art">
        <span className="eyebrow">
          {admin ? "RESTAURANT WORKSPACE" : "WHERE FLAVOUR BELONGS"}
        </span>
        <h2>
          {admin ? (
            <>
              Behind every feast,
              <br />
              <em>a great team.</em>
            </>
          ) : (
            <>
              Good food.
              <br />
              Great company.
              <br />
              <em>Your republic.</em>
            </>
          )}
        </h2>
        <p>
          {admin
            ? "Manage the kitchen, the orders and the little details that make every meal special."
            : "Save your favourites, find your previous feasts, and make the next one even easier."}
        </p>
        <span aria-hidden="true">
          <Icon name="asterisk" size="1em" />
        </span>
      </div>
      <div className="auth-form-wrap">
        {admin && (
          <div className="auth-brand">
            <Brand />
          </div>
        )}
        <span className="eyebrow">
          {admin
            ? "STAFF & ADMINISTRATORS"
            : register
              ? "JOIN THE TABLE"
              : "PULL UP A CHAIR"}
        </span>
        <h1>{title}</h1>
        <form onSubmit={submit} className="stack-form">
          {register && (
            <Field label="Full name" name="name" autoComplete="name" required />
          )}
          {!reset && (
            <Field
              label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
          )}
          {!forgot && (
            <Field label={reset ? "New password" : "Password"}>
              <div className="password-field">
                <input
                  name="password"
                  type={visible ? "text" : "password"}
                  autoComplete={
                    register || reset ? "new-password" : "current-password"
                  }
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  className="icon-button"
                  aria-label={visible ? "Hide password" : "Show password"}
                  onClick={() => setVisible(!visible)}
                >
                  <Icon name="eye" size={18} />
                </button>
              </div>
            </Field>
          )}
          {(register || reset) && (
            <Field
              label="Confirm password"
              name="confirm"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
            />
          )}
          <FormMessage error message={error} />
          <FormMessage message={message} />
          {register && (
            <p className="subtle">
              By registering, you agree to our <Link to="/terms">terms</Link>{" "}
              and <Link to="/privacy">privacy information</Link>.
            </p>
          )}
          <button
            className="button"
            disabled={
              busy || (reset && (!params.get("token") || !params.get("uid")))
            }
          >
            {busy
              ? "Please wait…"
              : forgot
                ? "Send reset instructions"
                : reset
                  ? "Update password"
                  : register
                    ? "Create account"
                    : "Sign in"}
            <Icon name="arrow" />
          </button>
          {reset && !params.get("token") && (
            <p className="subtle">
              Open the complete reset link from your email to set a new
              password.
            </p>
          )}
        </form>
        <div className="auth-links">
          {kind === "login" && (
            <>
              <Link to="/forgot-password">Forgot your password?</Link>
              {!admin && (
                <p>
                  New around here?{" "}
                  <Link to={`/register${location.search}`}>
                    Create an account
                  </Link>
                </p>
              )}
            </>
          )}
          {kind !== "login" && <Link to="/login">Back to sign in</Link>}
          {!admin && (
            <Link to="/menu">
              Continue as a guest
              <Icon name="arrow" size={15} />
            </Link>
          )}
        </div>
        {isDemo && (
          <div className="demo-access">
            <DemoNotice>
              No real authentication is performed in preview mode.
            </DemoNotice>
            {admin ? (
              <div className="button-row">
                <button
                  className="button outline"
                  onClick={() => demo("admin")}
                >
                  Explore as demo admin
                </button>
                <button className="text-button" onClick={() => demo("staff")}>
                  Explore as demo staff
                </button>
              </div>
            ) : (
              <button
                className="button outline"
                onClick={() => demo("customer")}
              >
                Explore a demo account
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
