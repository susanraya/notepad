// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";
import { setSessionToken } from "@/lib/api";

const { Check } = Icons;

const PRODUCT = "notepad";
const SCREEN = "Sign In";
// Why a returning user lands here: their session reached its inactivity expiry,
// or they opened a notes page while signed out.
const SESSION_NOTICE = "Session expired";
const GENERIC_FAILURE_MESSAGE =
  "That email and password don’t match an account. Check both and try again.";
const mix = (colour, percent) => `color-mix(in srgb, ${colour} ${percent}%, transparent)`;

export default function Screen() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  // idle | submitting | error | unverified
  const [phase, setPhase] = React.useState("idle");
  const [message, setMessage] = React.useState("");
  const glass = {
    backgroundColor: "rgba(255,255,255,0.07)",
    border: "1px solid rgba(255,255,255,0.14)",
    borderRadius: brand.radius,
  };
  const glow = `0 20px 60px -10px ${mix(brand.primaryColor, 70)}`;

  function signIn(e) {
    e.preventDefault();
    if (phase === "submitting") return;
    setPhase("submitting");
    api
      .POST("/auth/login", { body: { email: email.trim(), password } })
      .then(({ data, error, response }) => {
        if (data) {
          setSessionToken(data.token);
          navigate("notes");
          return;
        }
        if (response?.status === 403) {
          setMessage(error?.detail ?? "Verify your email before signing in.");
          setPhase("unverified");
          return;
        }
        setMessage(error?.detail ?? GENERIC_FAILURE_MESSAGE);
        setPhase("error");
      });
  }

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden text-white"
      style={{ fontFamily: brand.fontBody }}
    >
      <div
        aria-hidden
        className="absolute -left-32 top-[-120px] h-[520px] w-[520px] rounded-full blur-[120px]"
        style={{ backgroundColor: mix(brand.primaryColor, 70) }}
      />
      <div
        aria-hidden
        className="absolute bottom-[-160px] right-[-80px] h-[560px] w-[560px] rounded-full blur-[130px]"
        style={{ backgroundColor: mix(brand.accentColor, 60) }}
      />
      <p
        className="absolute left-10 top-8 text-lg font-bold"
        style={{ fontFamily: brand.fontHeading }}
      >
        {PRODUCT}
      </p>

      <main
        className="relative w-full max-w-[420px] p-10 backdrop-blur-2xl"
        style={{ ...glass, boxShadow: "0 40px 120px -20px rgba(0,0,0,0.6)" }}
      >
        <p
          className="inline-flex rounded-full px-3 py-1 text-xs font-semibold"
          style={{ backgroundColor: mix(brand.accentColor, 25), color: "#fff" }}
        >
          ● {SESSION_NOTICE}
        </p>
        <h1
          className="mt-5 text-4xl font-extrabold tracking-tight"
          style={{ fontFamily: brand.fontHeading }}
        >
          {SCREEN}
        </h1>
        <p className="mt-2 text-sm text-white/65">
          Your notes are private to your account. Sign in to pick up where you left off.
        </p>
        {phase === "unverified" ? (
          <div
            data-testid="sign-in-unverified"
            role="alert"
            className="mt-8 p-4 text-sm font-semibold"
            style={{ ...glass, boxShadow: glow }}
          >
            <div className="flex items-start gap-3">
              <Icons.AlertCircle
                aria-hidden
                className="mt-0.5 h-4 w-4 shrink-0"
                style={{ color: brand.accentColor }}
              />
              <span>{message}</span>
            </div>
            <button
              type="button"
              data-testid="sign-in-resend-verification"
              onClick={() => navigate("verify-email")}
              className="mt-4 h-11 w-full text-sm font-bold text-white transition-transform hover:scale-[1.02]"
              style={{
                background: `linear-gradient(90deg, ${brand.primaryColor}, ${brand.accentColor})`,
                borderRadius: brand.radius,
              }}
            >
              Resend verification email
            </button>
          </div>
        ) : (
          <form className="mt-8 space-y-4" onSubmit={signIn}>
            {phase === "error" ? (
              <div
                data-testid="sign-in-error"
                role="alert"
                className="flex items-start gap-3 p-4 text-sm font-semibold"
                style={{ ...glass, borderColor: mix(brand.accentColor, 55), color: "#fff" }}
              >
                <Icons.AlertCircle
                  aria-hidden
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: brand.accentColor }}
                />
                <span>{message}</span>
              </div>
            ) : null}
            <label htmlFor="tech-email" className="sr-only">
              Email address
            </label>
            <input
              id="tech-email"
              data-testid="sign-in-email-input"
              type="email"
              required
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 w-full px-4 text-sm text-white placeholder:text-white/40 outline-none focus:ring-2"
              style={glass}
            />
            <label htmlFor="tech-password" className="sr-only">
              Password
            </label>
            <input
              id="tech-password"
              data-testid="sign-in-password-input"
              type="password"
              required
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 w-full px-4 text-sm text-white placeholder:text-white/40 outline-none focus:ring-2"
              style={glass}
            />
            <button
              type="submit"
              data-testid="sign-in-submit"
              disabled={phase === "submitting"}
              className="h-12 w-full text-sm font-bold text-white transition-transform hover:scale-[1.02]"
              style={{
                background: `linear-gradient(90deg, ${brand.primaryColor}, ${brand.accentColor})`,
                borderRadius: brand.radius,
                boxShadow: glow,
                opacity: phase === "submitting" ? 0.6 : 1,
                cursor: phase === "submitting" ? "not-allowed" : "pointer",
              }}
            >
              {phase === "submitting" ? "Signing in…" : "Sign in →"}
            </button>
          </form>
        )}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => navigate("password-reset")}
            className="h-11 text-sm font-semibold hover:bg-white/10"
            style={glass}
          >
            Forgot password
          </button>
          <button
            type="button"
            onClick={() => navigate("verify-email")}
            className="h-11 text-sm font-semibold hover:bg-white/10"
            style={glass}
          >
            Resend verification
          </button>
        </div>
        <p className="mt-8 text-center text-sm text-white/60">
          New to {PRODUCT}?{" "}
          <button
            type="button"
            onClick={() => navigate("register")}
            className="font-bold"
            style={{ color: brand.accentColor }}
          >
            Create account
          </button>
        </p>
      </main>
    </div>
  );
}
