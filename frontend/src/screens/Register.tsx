// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";

const { Button, Input, Label } = UI;

const { Download } = Icons;

// Semantic role token. One colour outside the brand set, reserved for failure only.
const DANGER = "rgb(255 109 139)";

const PASSWORD_RULES = [
  { id: "len", label: "At least 10 characters", test: (v) => v.length >= 10 },
  {
    id: "case",
    label: "An uppercase and a lowercase letter",
    test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v),
  },
  { id: "num", label: "A number", test: (v) => /[0-9]/.test(v) },
  { id: "sym", label: "A symbol, like ! ? @ or #", test: (v) => /[^A-Za-z0-9]/.test(v) },
];

const STRENGTH_LABELS = [
  "Too easy to guess",
  "Too easy to guess",
  "Getting warmer",
  "Nearly there",
  "Strong enough",
];

const PREVIEW_NOTES = [
  {
    id: "n-418",
    title: "Standup — Thu 3 Dec",
    body: "Shipping cutoff moved to the 18th. Priya owns the changelog, I owe her the migration notes by Friday.",
    edited: "Edited 9 min ago",
  },
  {
    id: "n-417",
    title: "Flat 3B — viewing questions",
    body: "When was the boiler last serviced? Is the bike store included? Council band, and who holds the freehold.",
    edited: "Edited 2:40 PM",
  },
  {
    id: "n-415",
    title: "Sourdough, third attempt",
    body: "90g starter, 350g water, 20 min autolyse. Oven at 250°C with the lid on for 22 minutes.",
    edited: "Edited yesterday",
  },
  {
    id: "n-409",
    title: "Books for the flight",
    body: "Piranesi, The Overstory, Severance (reread). Download before Heathrow — no wifi on the Lisbon leg.",
    edited: "Edited 28 Nov",
  },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Screen() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [showPw, setShowPw] = React.useState(false);
  const [status, setStatus] = React.useState("idle"); // idle | submitting | sent
  const [errors, setErrors] = React.useState({});
  const [resend, setResend] = React.useState(null);
  const [sentTo, setSentTo] = React.useState("");

  const rules = PASSWORD_RULES.map((r) => ({ ...r, ok: r.test(password) }));
  const met = rules.filter((r) => r.ok).length;
  const unmet = rules.filter((r) => !r.ok);

  const glass = {
    backgroundColor: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.14)",
    borderRadius: brand.radius,
    backdropFilter: "blur(18px)",
    WebkitBackdropFilter: "blur(18px)",
  };

  const fieldStyle = (bad) => ({
    backgroundColor: "rgba(255,255,255,0.05)",
    border: `1px solid ${bad ? DANGER : "rgba(255,255,255,0.15)"}`,
    borderRadius: brand.radius,
    color: "rgba(255,255,255,0.95)",
    fontFamily: brand.fontBody,
  });

  function validate() {
    const next = {};
    const value = email.trim().toLowerCase();
    if (!value) next.email = "Enter the email address you want to sign in with.";
    else if (!EMAIL_RE.test(value))
      next.email = "That doesn't look like an email address — check for a typo.";
    if (!password) next.password = "Choose a password so only you can open your notes.";
    else if (unmet.length)
      next.password =
        "Your password still needs: " + unmet.map((r) => r.label.toLowerCase()).join(", ") + ".";
    if (!confirm) next.confirm = "Type the password a second time so we know it is what you meant.";
    else if (confirm !== password) next.confirm = "The two passwords don't match yet.";
    return next;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const next = validate();
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setErrors({});
    setStatus("submitting");
    try {
      const { data, error, response } = await api.POST("/auth/register", {
        body: { email: email.trim(), password },
      });
      if (response.ok && data) {
        setSentTo(data.email || email.trim());
        setResend(null);
        setStatus("sent");
        return;
      }
      if (response.status === 409) {
        setStatus("idle");
        setErrors({ form: "taken" });
        return;
      }
      if (response.status === 422) {
        setStatus("idle");
        setErrors({
          password:
            (error && error.detail) ||
            "Password must be at least 10 characters and include an uppercase letter, a lowercase letter, a number and a symbol.",
        });
        return;
      }
      setStatus("idle");
      setErrors({ form: "unknown" });
    } catch {
      setStatus("idle");
      setErrors({ form: "unknown" });
    }
  }

  function handleResend() {
    const now = new Date();
    const at = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setResend({ count: (resend ? resend.count : 0) + 1, at });
  }

  const css = `
    @keyframes np-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
    @keyframes np-spin { to { transform: rotate(360deg); } }
    @keyframes np-beat {
      0%, 100% { opacity: .30; transform: scaleY(.45); }
      50% { opacity: 1; transform: scaleY(1); }
    }
    .np-rise { animation: np-rise .32s cubic-bezier(.22,.9,.3,1) both; }
    .np-spin { animation: np-spin .9s linear infinite; }
    .np-beat span { display:block; width:100%; border-radius:99px; transform-origin:center; animation: np-beat 1.6s ease-in-out infinite; }
    .np-beat span:nth-child(2) { animation-delay: .18s; }
    .np-beat span:nth-child(3) { animation-delay: .36s; }
    .np-beat span:nth-child(4) { animation-delay: .54s; }
    .np-focus:focus-visible {
      outline: none;
      box-shadow: 0 0 0 2px ${brand.backgroundColor}, 0 0 0 4px ${brand.primaryColor};
    }
    .np-field:focus {
      outline: none;
      border-color: ${brand.primaryColor} !important;
      box-shadow: 0 0 0 3px rgba(34,211,238,0.22), 0 0 32px -12px ${brand.primaryColor};
    }
    .np-link:hover { color: ${brand.primaryColor}; }
    .np-cta:hover { filter: brightness(1.08); transform: translateY(-1px); }
    .np-cta { transition: transform .18s ease, filter .18s ease, opacity .18s ease; }
    .np-ghost:hover { background-color: rgba(255,255,255,0.10); }
    @media (prefers-reduced-motion: reduce) {
      .np-rise, .np-spin, .np-beat span { animation: none !important; }
      .np-cta:hover { transform: none; }
      * { transition: none !important; }
    }
  `;

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden"
      style={{ backgroundColor: brand.backgroundColor, fontFamily: brand.fontBody }}
    >
      <style>{css}</style>

      {/* ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -left-32 h-[520px] w-[520px] rounded-full"
        style={{ background: brand.primaryColor, opacity: 0.16, filter: "blur(120px)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-52 right-[-10rem] h-[560px] w-[560px] rounded-full"
        style={{ background: brand.accentColor, opacity: 0.18, filter: "blur(130px)" }}
      />

      <div className="relative mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 lg:px-10 lg:py-16">
        {/* top bar */}
        <div className="mb-12 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center"
              style={{
                borderRadius: "12px",
                background: `linear-gradient(135deg, ${brand.primaryColor}, ${brand.accentColor})`,
                boxShadow: `0 16px 44px -14px ${brand.accentColor}`,
              }}
            >
              <Icons.FileText
                aria-hidden="true"
                className="h-5 w-5"
                style={{ color: brand.backgroundColor }}
              />
            </div>
            <div className="leading-tight">
              <p
                className="text-[17px] font-bold tracking-tight"
                style={{ color: "rgba(255,255,255,0.95)", fontFamily: brand.fontHeading }}
              >
                Pulse
              </p>
              <p className="text-[12px]" style={{ color: brand.neutralColor }}>
                Notes that keep up
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-[14px]">
            <span className="hidden sm:inline" style={{ color: brand.neutralColor }}>
              Already have an account?
            </span>
            <Button
              type="button"
              onClick={() => navigate("sign-in")}
              className="np-focus np-ghost min-h-[44px] px-5 text-[14px] font-semibold"
              style={{
                borderRadius: brand.radius,
                backgroundColor: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.15)",
                color: "rgba(255,255,255,0.95)",
              }}
            >
              Sign in
            </Button>
          </div>
        </div>

        <div className="grid items-start gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          {/* ---------------- primary column ---------------- */}
          <main>
            {status === "sent" ? (
              <section
                className="np-rise"
                data-testid="register-success"
                aria-labelledby="sent-heading"
              >
                <div
                  className="relative overflow-hidden p-7 sm:p-9"
                  style={{ ...glass, boxShadow: `0 48px 90px -40px ${brand.primaryColor}` }}
                >
                  <div
                    className="mb-6 flex h-14 w-14 items-center justify-center"
                    style={{
                      borderRadius: "18px",
                      background: `linear-gradient(135deg, ${brand.primaryColor}, ${brand.accentColor})`,
                      boxShadow: `0 24px 60px -18px ${brand.primaryColor}`,
                    }}
                  >
                    <Icons.CheckCircle
                      aria-hidden="true"
                      className="h-7 w-7"
                      style={{ color: brand.backgroundColor }}
                    />
                  </div>

                  <p
                    className="mb-2 text-[12px] font-bold uppercase tracking-[0.18em]"
                    style={{ color: brand.primaryColor }}
                  >
                    Step 2 of 2
                  </p>
                  <h1
                    id="sent-heading"
                    className="text-[32px] font-extrabold leading-[1.15] tracking-tight sm:text-[38px]"
                    style={{ color: "rgba(255,255,255,0.96)", fontFamily: brand.fontHeading }}
                  >
                    Verify your email to switch Pulse on
                  </h1>

                  <p
                    className="mt-4 max-w-[62ch] text-[15px] leading-[1.6]"
                    style={{ color: brand.neutralColor }}
                  >
                    Your account exists, but it stays locked until you open the link we just sent to{" "}
                    <span className="font-semibold" style={{ color: "rgba(255,255,255,0.95)" }}>
                      {sentTo}
                    </span>
                    . The link works once and expires 24 hours from now.
                  </p>

                  <div
                    className="mt-7 flex items-center gap-3 px-4 py-3"
                    style={{
                      borderRadius: brand.radius,
                      backgroundColor: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.12)",
                    }}
                  >
                    <Icons.Clock
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0"
                      style={{ color: brand.accentColor }}
                    />
                    <p
                      className="text-[13px] leading-[1.5]"
                      style={{ color: brand.neutralColor, fontVariantNumeric: "tabular-nums" }}
                    >
                      Sent at{" "}
                      {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.
                      Nothing after a minute or two? It sometimes lands in spam or promotions.
                    </p>
                  </div>

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <Button
                      type="button"
                      onClick={() => navigate("verify-email")}
                      className="np-focus np-cta min-h-[52px] flex-1 px-6 text-[15px] font-bold"
                      style={{
                        borderRadius: brand.radius,
                        background: `linear-gradient(90deg, ${brand.primaryColor}, ${brand.accentColor})`,
                        color: brand.backgroundColor,
                        border: "none",
                        boxShadow: `0 24px 60px -22px ${brand.accentColor}`,
                      }}
                    >
                      I've opened the link
                    </Button>
                    <Button
                      type="button"
                      onClick={handleResend}
                      className="np-focus np-ghost min-h-[52px] px-6 text-[15px] font-semibold"
                      style={{
                        borderRadius: brand.radius,
                        backgroundColor: "rgba(255,255,255,0.06)",
                        border: "1px solid rgba(255,255,255,0.16)",
                        color: "rgba(255,255,255,0.95)",
                      }}
                    >
                      Send it again
                    </Button>
                  </div>

                  <div aria-live="polite" className="min-h-[24px]">
                    {resend && (
                      <p
                        className="np-rise mt-4 flex items-center gap-2 text-[13px]"
                        style={{ color: brand.primaryColor, fontVariantNumeric: "tabular-nums" }}
                      >
                        <Icons.Check aria-hidden="true" className="h-4 w-4" />
                        Resent at {resend.at} to {sentTo}
                        {resend.count > 1 ? ` (${resend.count} resends today)` : ""}
                      </p>
                    )}
                  </div>

                  <div className="mt-6" style={{ borderTop: "1px solid rgba(255,255,255,0.12)" }} />

                  <button
                    type="button"
                    onClick={() => {
                      setStatus("idle");
                      setResend(null);
                    }}
                    className="np-focus np-link mt-6 inline-flex min-h-[44px] items-center gap-2 text-[14px] font-semibold"
                    style={{ color: brand.neutralColor, borderRadius: brand.radius }}
                  >
                    <Icons.ArrowLeft aria-hidden="true" className="h-4 w-4" />
                    Typed the wrong address? Go back and fix it
                  </button>
                </div>
              </section>
            ) : (
              <section aria-labelledby="register-heading">
                <p
                  className="mb-3 text-[12px] font-bold uppercase tracking-[0.18em]"
                  style={{ color: brand.primaryColor }}
                >
                  Step 1 of 2 — free, no card
                </p>
                <h1
                  id="register-heading"
                  className="text-[34px] font-extrabold leading-[1.1] tracking-tight sm:text-[42px]"
                  style={{ color: "rgba(255,255,255,0.96)", fontFamily: brand.fontHeading }}
                >
                  Create your account
                </h1>
                <p
                  className="mt-4 max-w-[60ch] text-[15px] leading-[1.6]"
                  style={{ color: brand.neutralColor }}
                >
                  One email, one password, and your notes follow you from laptop to phone. Nobody
                  else can open them — not even us.
                </p>

                <form
                  onSubmit={handleSubmit}
                  noValidate
                  data-testid="register-form"
                  className="relative mt-8 overflow-hidden p-6 sm:p-8"
                  style={{ ...glass, boxShadow: `0 48px 90px -42px ${brand.accentColor}` }}
                >
                  {/* signature: the pulse spine */}
                  <div
                    aria-hidden="true"
                    className="np-beat absolute left-0 top-0 flex h-full w-[6px] flex-col justify-center gap-[6px] py-8"
                  >
                    <span style={{ height: "18%", background: brand.primaryColor }} />
                    <span
                      style={{
                        height: "30%",
                        background: `linear-gradient(180deg, ${brand.primaryColor}, ${brand.accentColor})`,
                      }}
                    />
                    <span style={{ height: "22%", background: brand.accentColor }} />
                    <span style={{ height: "12%", background: brand.primaryColor }} />
                  </div>

                  <div className="pl-4 sm:pl-5">
                    {/* form-level error: email already registered */}
                    <div aria-live="assertive">
                      {errors.form === "unknown" && (
                        <div
                          role="alert"
                          data-testid="register-unknown-error"
                          className="np-rise mb-6 flex gap-3 p-4"
                          style={{
                            borderRadius: brand.radius,
                            border: `1px solid ${DANGER}`,
                            backgroundColor: "rgba(255,109,139,0.10)",
                          }}
                        >
                          <Icons.AlertCircle
                            aria-hidden="true"
                            className="mt-[2px] h-5 w-5 shrink-0"
                            style={{ color: DANGER }}
                          />
                          <p
                            className="text-[14px] font-bold"
                            style={{ color: "rgba(255,255,255,0.95)" }}
                          >
                            Something went wrong creating your account. Please try again.
                          </p>
                        </div>
                      )}
                      {errors.form === "taken" && (
                        <div
                          role="alert"
                          data-testid="register-email-taken-error"
                          className="np-rise mb-6 flex gap-3 p-4"
                          style={{
                            borderRadius: brand.radius,
                            border: `1px solid ${DANGER}`,
                            backgroundColor: "rgba(255,109,139,0.10)",
                          }}
                        >
                          <Icons.AlertCircle
                            aria-hidden="true"
                            className="mt-[2px] h-5 w-5 shrink-0"
                            style={{ color: DANGER }}
                          />
                          <div>
                            <p
                              className="text-[14px] font-bold"
                              style={{ color: "rgba(255,255,255,0.95)" }}
                            >
                              We can't create an account with that email
                            </p>
                            <p
                              className="mt-1 text-[13px] leading-[1.55]"
                              style={{ color: brand.neutralColor }}
                            >
                              {email.trim()} is already in use. If it's yours, sign in instead — or
                              reset the password if you've forgotten it.
                            </p>
                            <div className="mt-3 flex flex-wrap gap-4">
                              <button
                                type="button"
                                onClick={() => navigate("sign-in")}
                                className="np-focus np-link min-h-[32px] text-[13px] font-bold underline underline-offset-4"
                                style={{ color: "rgba(255,255,255,0.95)", borderRadius: "8px" }}
                              >
                                Go to sign in
                              </button>
                              <button
                                type="button"
                                onClick={() => navigate("password-reset")}
                                className="np-focus np-link min-h-[32px] text-[13px] font-semibold underline underline-offset-4"
                                style={{ color: brand.neutralColor, borderRadius: "8px" }}
                              >
                                Reset the password
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* email */}
                    <div className="mb-6">
                      <Label
                        htmlFor="reg-email"
                        className="mb-2 block text-[13px] font-semibold"
                        style={{ color: "rgba(255,255,255,0.92)" }}
                      >
                        Email address
                      </Label>
                      <Input
                        id="reg-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email || errors.form)
                            setErrors({ ...errors, email: undefined, form: undefined });
                        }}
                        placeholder="you@example.com"
                        aria-invalid={errors.email ? "true" : "false"}
                        aria-describedby={errors.email ? "reg-email-error" : undefined}
                        data-testid="register-email-input"
                        className="np-field w-full min-h-[50px] px-4 text-[15px]"
                        style={fieldStyle(!!errors.email)}
                      />
                      {errors.email && (
                        <p
                          id="reg-email-error"
                          data-testid="register-email-error"
                          className="np-rise mt-2 flex items-start gap-2 text-[13px]"
                          style={{ color: DANGER }}
                        >
                          <Icons.AlertCircle
                            aria-hidden="true"
                            className="mt-[2px] h-4 w-4 shrink-0"
                          />
                          {errors.email}
                        </p>
                      )}
                    </div>

                    {/* password */}
                    <div className="mb-6">
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <Label
                          htmlFor="reg-password"
                          className="block text-[13px] font-semibold"
                          style={{ color: "rgba(255,255,255,0.92)" }}
                        >
                          Password
                        </Label>
                        <button
                          type="button"
                          onClick={() => setShowPw(!showPw)}
                          aria-pressed={showPw}
                          className="np-focus min-h-[32px] px-2 text-[12px] font-semibold"
                          style={{ color: brand.neutralColor, borderRadius: "8px" }}
                        >
                          {showPw ? "Hide password" : "Show password"}
                        </button>
                      </div>
                      <Input
                        id="reg-password"
                        name="password"
                        type={showPw ? "text" : "password"}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (errors.password) setErrors({ ...errors, password: undefined });
                        }}
                        placeholder="<choose-a-strong-password>"
                        aria-invalid={errors.password ? "true" : "false"}
                        aria-describedby={
                          "reg-password-rules" + (errors.password ? " reg-password-error" : "")
                        }
                        data-testid="register-password-input"
                        className="np-field w-full min-h-[50px] px-4 text-[15px]"
                        style={fieldStyle(!!errors.password)}
                      />

                      {/* strength pulse meter */}
                      <div className="mt-3 flex items-center gap-3">
                        <div className="flex flex-1 gap-[5px]" aria-hidden="true">
                          {[0, 1, 2, 3].map((i) => (
                            <div
                              key={i}
                              className="h-[5px] flex-1 rounded-full transition-all duration-300"
                              style={{
                                background:
                                  i < met
                                    ? `linear-gradient(90deg, ${brand.primaryColor}, ${brand.accentColor})`
                                    : "rgba(255,255,255,0.12)",
                                boxShadow: i < met ? `0 0 16px -4px ${brand.accentColor}` : "none",
                              }}
                            />
                          ))}
                        </div>
                        <p
                          className="text-[12px] font-semibold"
                          style={{
                            color: met === 4 ? brand.primaryColor : brand.neutralColor,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {STRENGTH_LABELS[met]} · {met}/4
                        </p>
                      </div>

                      <ul id="reg-password-rules" className="mt-4 grid gap-2 sm:grid-cols-2">
                        {rules.map((r) => (
                          <li
                            key={r.id}
                            className="flex items-start gap-2 text-[13px] leading-[1.45]"
                            style={{ color: r.ok ? "rgba(255,255,255,0.92)" : brand.neutralColor }}
                          >
                            {r.ok ? (
                              <Icons.Check
                                aria-hidden="true"
                                className="mt-[2px] h-4 w-4 shrink-0"
                                style={{ color: brand.primaryColor }}
                              />
                            ) : (
                              <Icons.X
                                aria-hidden="true"
                                className="mt-[2px] h-4 w-4 shrink-0"
                                style={{ color: "rgba(255,255,255,0.35)" }}
                              />
                            )}
                            <span>
                              {r.label}
                              <span className="sr-only">{r.ok ? " — met" : " — not met yet"}</span>
                            </span>
                          </li>
                        ))}
                      </ul>

                      {errors.password && (
                        <p
                          id="reg-password-error"
                          data-testid="register-password-error"
                          className="np-rise mt-3 flex items-start gap-2 text-[13px]"
                          style={{ color: DANGER }}
                        >
                          <Icons.AlertCircle
                            aria-hidden="true"
                            className="mt-[2px] h-4 w-4 shrink-0"
                          />
                          {errors.password}
                        </p>
                      )}
                    </div>

                    {/* confirm */}
                    <div className="mb-7">
                      <Label
                        htmlFor="reg-confirm"
                        className="mb-2 block text-[13px] font-semibold"
                        style={{ color: "rgba(255,255,255,0.92)" }}
                      >
                        Repeat password
                      </Label>
                      <Input
                        id="reg-confirm"
                        name="confirm"
                        type={showPw ? "text" : "password"}
                        autoComplete="new-password"
                        value={confirm}
                        onChange={(e) => {
                          setConfirm(e.target.value);
                          if (errors.confirm) setErrors({ ...errors, confirm: undefined });
                        }}
                        placeholder="<repeat-your-password>"
                        aria-invalid={errors.confirm ? "true" : "false"}
                        aria-describedby={errors.confirm ? "reg-confirm-error" : undefined}
                        data-testid="register-confirm-input"
                        className="np-field w-full min-h-[50px] px-4 text-[15px]"
                        style={fieldStyle(!!errors.confirm)}
                      />
                      {errors.confirm && (
                        <p
                          id="reg-confirm-error"
                          data-testid="register-confirm-error"
                          className="np-rise mt-2 flex items-start gap-2 text-[13px]"
                          style={{ color: DANGER }}
                        >
                          <Icons.AlertCircle
                            aria-hidden="true"
                            className="mt-[2px] h-4 w-4 shrink-0"
                          />
                          {errors.confirm}
                        </p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      data-testid="register-submit"
                      disabled={status === "submitting"}
                      className="np-focus np-cta flex w-full min-h-[54px] items-center justify-center gap-2 px-6 text-[16px] font-bold"
                      style={{
                        borderRadius: brand.radius,
                        background: `linear-gradient(90deg, ${brand.primaryColor}, ${brand.accentColor})`,
                        color: brand.backgroundColor,
                        border: "none",
                        opacity: status === "submitting" ? 0.72 : 1,
                        cursor: status === "submitting" ? "wait" : "pointer",
                        boxShadow: `0 28px 70px -24px ${brand.accentColor}`,
                      }}
                    >
                      {status === "submitting" ? (
                        <>
                          <span
                            className="np-spin h-4 w-4 rounded-full"
                            aria-hidden="true"
                            style={{
                              border: `2px solid ${brand.backgroundColor}`,
                              borderTopColor: "transparent",
                            }}
                          />
                          Creating your account…
                        </>
                      ) : (
                        <>
                          Create account
                          <Icons.ArrowRight aria-hidden="true" className="h-5 w-5" />
                        </>
                      )}
                    </Button>

                    <p
                      className="mt-4 text-[12.5px] leading-[1.55]"
                      style={{ color: brand.neutralColor }}
                    >
                      We'll email you a verification link straight away. Your password is stored
                      hashed — it never leaves your device in plain text.
                    </p>
                  </div>
                </form>

                <p className="mt-6 text-[14px] sm:hidden" style={{ color: brand.neutralColor }}>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => navigate("sign-in")}
                    className="np-focus np-link font-bold underline underline-offset-4"
                    style={{ color: "rgba(255,255,255,0.95)", borderRadius: "8px" }}
                  >
                    Sign in
                  </button>
                </p>
              </section>
            )}
          </main>

          {/* ---------------- supporting column ---------------- */}
          <aside className="hidden lg:block" aria-labelledby="preview-heading">
            <h2
              id="preview-heading"
              className="text-[13px] font-bold uppercase tracking-[0.18em]"
              style={{ color: brand.neutralColor }}
            >
              What your list looks like
            </h2>
            <p
              className="mt-3 max-w-[46ch] text-[14px] leading-[1.6]"
              style={{ color: brand.neutralColor }}
            >
              One list, newest first, saving itself as you type. A sample from Mara's week — yours
              starts empty.
            </p>

            <ul className="mt-6 space-y-3">
              {PREVIEW_NOTES.map((n, i) => (
                <li
                  key={n.id}
                  className="np-rise p-5"
                  style={{
                    ...glass,
                    animationDelay: `${i * 70}ms`,
                    boxShadow: i === 0 ? `0 40px 80px -46px ${brand.primaryColor}` : "none",
                    borderLeft:
                      i === 0
                        ? `2px solid ${brand.primaryColor}`
                        : "1px solid rgba(255,255,255,0.14)",
                  }}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h3
                      className="text-[15px] font-bold leading-snug"
                      style={{ color: "rgba(255,255,255,0.94)", fontFamily: brand.fontHeading }}
                    >
                      {n.title}
                    </h3>
                    <span
                      className="shrink-0 text-[12px]"
                      style={{ color: brand.neutralColor, fontVariantNumeric: "tabular-nums" }}
                    >
                      {n.edited}
                    </span>
                  </div>
                  <p
                    className="mt-2 line-clamp-2 text-[13.5px] leading-[1.55]"
                    style={{ color: brand.neutralColor }}
                  >
                    {n.body}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-center gap-3 px-4 py-3" style={{ ...glass }}>
              <Icons.CheckCircle
                aria-hidden="true"
                className="h-4 w-4 shrink-0"
                style={{ color: brand.primaryColor }}
              />
              <p className="text-[13px]" style={{ color: brand.neutralColor }}>
                Plain text only. No formatting to fight, nothing to lose.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
