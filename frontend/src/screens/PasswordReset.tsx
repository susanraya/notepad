// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const { Button, Card, CardContent, Input, Label, Switch } = UI;

const {
  Check,
  X,
  ChevronRight,
  User,
  Home,
  Clock,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  CheckCircle,
} = Icons;

const hexToRgba = (hex, alpha) => {
  const h = String(hex || "").replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(255,255,255,${alpha})`;
  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
};

const TABS = [
  { key: "request", label: "Email me a link" },
  { key: "set", label: "Set a new password" },
];

const PASSWORD_RULES = [
  { id: "len", label: "At least 10 characters", test: (p) => p.length >= 10 },
  {
    id: "case",
    label: "An uppercase and a lowercase letter",
    test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p),
  },
  {
    id: "digit",
    label: "A number or a symbol",
    test: (p) => /[0-9]/.test(p) || /[^A-Za-z0-9]/.test(p),
  },
];

const STRENGTH_LABELS = ["Too short", "Weak", "Fair", "Strong", "Excellent"];

const HOW_IT_WORKS = [
  {
    id: "once",
    title: "One link, one use",
    body: "Opening the link signs the reset. Ask for another and the older link stops working immediately.",
  },
  {
    id: "expiry",
    title: "Thirty minutes to use it",
    body: "After that the link is refused and we will offer you a fresh one — no need to start over.",
  },
  {
    id: "privacy",
    title: "We never confirm an address",
    body: "The message on screen reads the same whether or not an account exists for the email you typed.",
  },
];

// Signature motif: the pulse wave that also drives the wordmark and the strength meter.
const WAVE = [
  18, 34, 52, 30, 64, 88, 46, 72, 100, 58, 36, 78, 94, 44, 26, 62, 86, 40, 70, 54, 28, 48, 82, 32,
  20, 56, 38, 22,
];

const MASKED_RECIPIENT = "m•••••••n@fastmail.com";
const LINK_WINDOW_SECONDS = 767; // 12:47 left on the demonstration link

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Screen() {
  const navigate = useNavigate();
  const [tab, setTab] = React.useState("request");
  const [email, setEmail] = React.useState("");
  const [emailError, setEmailError] = React.useState("");
  const [requestStatus, setRequestStatus] = React.useState("idle"); // idle | sending | sent | limited
  const [sentAt, setSentAt] = React.useState("");
  const [attempts, setAttempts] = React.useState(0);
  const [cooldown, setCooldown] = React.useState(0);

  const [linkState, setLinkState] = React.useState("valid"); // valid | expired
  const [secsLeft, setSecsLeft] = React.useState(LINK_WINDOW_SECONDS);
  const [pw, setPw] = React.useState("");
  const [pw2, setPw2] = React.useState("");
  const [showPw, setShowPw] = React.useState(false);
  const [setStatus, setSetStatus] = React.useState("idle"); // idle | saving | saved
  const [formError, setFormError] = React.useState("");

  const timers = React.useRef([]);
  const tabRefs = React.useRef([]);
  const emailRef = React.useRef(null);

  React.useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), []);

  const later = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
  };

  // Resend cooldown
  React.useEffect(() => {
    if (cooldown <= 0) return undefined;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  // Reset-link expiry countdown
  React.useEffect(() => {
    if (tab !== "set" || linkState !== "valid" || setStatus === "saved") return undefined;
    if (secsLeft <= 0) {
      setLinkState("expired");
      return undefined;
    }
    const id = setTimeout(() => setSecsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [tab, linkState, secsLeft, setStatus]);

  const met = PASSWORD_RULES.map((r) => r.test(pw));
  const metCount = met.filter(Boolean).length;
  const strength =
    pw.length === 0 ? 0 : Math.min(4, metCount + (pw.length >= 16 && metCount === 3 ? 1 : 0));

  const mmss = `${String(Math.floor(secsLeft / 60)).padStart(2, "0")}:${String(secsLeft % 60).padStart(2, "0")}`;

  const ring = {
    "--tw-ring-color": brand.primaryColor,
    "--tw-ring-offset-color": brand.backgroundColor,
  };
  const glass = {
    backgroundColor: "rgba(255,255,255,0.06)",
    border: `1px solid ${hexToRgba("#ffffff", 0.14)}`,
    backdropFilter: "blur(18px)",
    WebkitBackdropFilter: "blur(18px)",
    borderRadius: brand.radius,
  };
  const inputStyle = {
    ...ring,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: "rgba(255,255,255,0.16)",
    color: "#ffffff",
    borderRadius: brand.radius,
  };
  const primaryBtn = {
    ...ring,
    backgroundImage: `linear-gradient(95deg, ${brand.primaryColor}, ${brand.accentColor})`,
    color: brand.backgroundColor,
    borderRadius: brand.radius,
    borderColor: "transparent",
    boxShadow: `0 20px 48px -14px ${hexToRgba(brand.accentColor, 0.6)}`,
  };
  const quietBtn = {
    ...ring,
    backgroundColor: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.16)",
    color: "#ffffff",
    borderRadius: brand.radius,
  };

  const onTabKeyDown = (e, idx) => {
    let next = null;
    if (e.key === "ArrowRight") next = (idx + 1) % TABS.length;
    if (e.key === "ArrowLeft") next = (idx - 1 + TABS.length) % TABS.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = TABS.length - 1;
    if (next === null) return;
    e.preventDefault();
    setTab(TABS[next].key);
    const node = tabRefs.current[next];
    if (node) node.focus();
  };

  const submitRequest = (e) => {
    e.preventDefault();
    if (requestStatus === "sending") return;
    const value = email.trim();
    if (!value) {
      setEmailError("Type the email address on your account so we know where to send the link.");
      return;
    }
    if (!EMAIL_RE.test(value)) {
      setEmailError(
        "That address is missing an @ or a domain — check it for a typo. We kept what you typed.",
      );
      return;
    }
    setEmailError("");
    setRequestStatus("sending");
    later(() => {
      const n = attempts + 1;
      setAttempts(n);
      setSentAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      setRequestStatus(n >= 3 ? "limited" : "sent");
      setCooldown(n >= 3 ? 0 : 45);
    }, 900);
  };

  const submitPassword = (e) => {
    e.preventDefault();
    if (setStatus === "saving") return;
    const missing = PASSWORD_RULES.filter((r) => !r.test(pw)).map((r) => r.label.toLowerCase());
    if (missing.length) {
      setFormError(`Your new password still needs ${missing.join(", and ")}.`);
      return;
    }
    if (pw !== pw2) {
      setFormError(
        "The two passwords are different. Retype the confirmation — nothing you typed was cleared.",
      );
      return;
    }
    setFormError("");
    setSetStatus("saving");
    later(() => setSetStatus("saved"), 1000);
  };

  const requestFresh = () => {
    setTab("request");
    setLinkState("valid");
    setSecsLeft(LINK_WINDOW_SECONDS);
    setRequestStatus("idle");
    setPw("");
    setPw2("");
    setFormError("");
    later(() => {
      if (emailRef.current) emailRef.current.focus();
    }, 60);
  };

  const labelCls = "text-[13px] font-semibold tracking-wide";
  const bodyCls = "text-[15px] leading-[1.6]";

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden"
      style={{ backgroundColor: brand.backgroundColor, fontFamily: brand.fontBody }}
    >
      <style>{`
        @keyframes np-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        @keyframes np-wave { 0%, 100% { transform: scaleY(0.45); opacity: 0.5; } 50% { transform: scaleY(1); opacity: 1; } }
        @keyframes np-breathe { 0%, 100% { opacity: 0.55; } 50% { opacity: 0.9; } }
        .np-rise { animation: np-rise 320ms cubic-bezier(.2,.7,.3,1) both; }
        .np-bar { animation: np-wave 2.6s ease-in-out infinite; transform-origin: bottom; }
        .np-breathe { animation: np-breathe 4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .np-rise, .np-bar, .np-breathe { animation: none !important; }
          * { transition-duration: 1ms !important; }
        }
      `}</style>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -left-32 h-[520px] w-[520px] rounded-full blur-3xl np-breathe"
        style={{
          background: `radial-gradient(circle, ${hexToRgba(brand.primaryColor, 0.3)}, transparent 68%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-52 right-[-120px] h-[600px] w-[600px] rounded-full blur-3xl np-breathe"
        style={{
          background: `radial-gradient(circle, ${hexToRgba(brand.accentColor, 0.26)}, transparent 70%)`,
        }}
      />

      <main className="relative mx-auto w-full max-w-6xl px-6 py-10 lg:px-8 lg:py-16">
        <header className="mb-12 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="flex h-8 items-end gap-1">
              {[14, 26, 20].map((h, i) => (
                <span
                  key={h}
                  className="np-bar block w-1 rounded-full"
                  style={{
                    height: `${h}px`,
                    animationDelay: `${i * 220}ms`,
                    backgroundImage: `linear-gradient(to top, ${brand.primaryColor}, ${brand.accentColor})`,
                  }}
                />
              ))}
            </span>
            <span
              className="text-[17px] font-bold tracking-tight text-white"
              style={{ fontFamily: brand.fontHeading }}
            >
              Note<span style={{ color: brand.accentColor }}>pad</span>
            </span>
          </div>
          <Button
            type="button"
            onClick={() => navigate("sign-in")}
            style={{
              ...quietBtn,
              backgroundColor: "transparent",
              border: "1px solid rgba(255,255,255,0.16)",
            }}
            className="h-11 px-4 text-[14px] font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          >
            <ArrowLeft aria-hidden="true" className="mr-2 h-4 w-4" />
            Back to sign in
          </Button>
        </header>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.02fr_1fr] lg:gap-16">
          {/* ---------- Left: statement + how reset links behave ---------- */}
          <section>
            <p
              className="mb-4 text-[12px] font-bold uppercase tracking-[0.18em]"
              style={{ color: brand.primaryColor }}
            >
              Account recovery
            </p>
            <h1
              className="max-w-[12ch] text-[38px] font-bold leading-[1.08] tracking-tight text-white sm:text-[44px]"
              style={{ fontFamily: brand.fontHeading }}
            >
              Reset your password
            </h1>
            <p
              className="mt-5 max-w-[58ch] text-[17px] leading-[1.6]"
              style={{ color: brand.neutralColor }}
            >
              Give us the address on your account and we will send a single-use link. Every note you
              have written stays exactly where you left it.
            </p>

            <div
              aria-hidden="true"
              className="mt-10 flex h-24 items-end gap-1.5 overflow-hidden rounded-2xl px-4 py-4"
              style={{
                borderRadius: brand.radius,
                backgroundColor: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              {WAVE.map((h, i) => (
                <span
                  key={`${h}-${i}`}
                  className="np-bar block flex-1 rounded-full"
                  style={{
                    height: `${h}%`,
                    animationDelay: `${i * 90}ms`,
                    backgroundImage: `linear-gradient(to top, ${hexToRgba(brand.primaryColor, 0.85)}, ${hexToRgba(
                      brand.accentColor,
                      0.9,
                    )})`,
                  }}
                />
              ))}
            </div>

            <h2
              className="mt-10 text-[20px] font-bold tracking-tight text-white"
              style={{ fontFamily: brand.fontHeading }}
            >
              How a reset link behaves
            </h2>
            <ul className="mt-5 space-y-5">
              {HOW_IT_WORKS.map((item) => (
                <li key={item.id} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: hexToRgba(brand.primaryColor, 0.14),
                      border: `1px solid ${hexToRgba(brand.primaryColor, 0.35)}`,
                      color: brand.primaryColor,
                    }}
                  >
                    {item.id === "expiry" ? (
                      <Clock className="h-4 w-4" />
                    ) : item.id === "privacy" ? (
                      <User className="h-4 w-4" />
                    ) : (
                      <Check className="h-4 w-4" />
                    )}
                  </span>
                  <div>
                    <h3 className="text-[15px] font-semibold text-white">{item.title}</h3>
                    <p
                      className={`mt-1 max-w-[52ch] ${bodyCls}`}
                      style={{ color: brand.neutralColor }}
                    >
                      {item.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div
              className="mt-10 max-w-md"
              style={{ borderTop: "1px solid rgba(255,255,255,0.12)" }}
            >
              <p className="pt-6 text-[14px]" style={{ color: brand.neutralColor }}>
                Never finished signing up?{" "}
                <button
                  type="button"
                  onClick={() => navigate("register")}
                  className="rounded font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                  style={{ ...ring, color: brand.primaryColor }}
                >
                  Create an account
                </button>
                {" · "}
                <button
                  type="button"
                  onClick={() => navigate("verify-email")}
                  className="rounded font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                  style={{ ...ring, color: brand.primaryColor }}
                >
                  Verify your email instead
                </button>
              </p>
            </div>
          </section>

          {/* ---------- Right: the flow ---------- */}
          <section>
            <Card
              style={{
                ...glass,
                boxShadow: `0 40px 90px -40px ${hexToRgba(brand.accentColor, 0.55)}`,
              }}
              className="overflow-hidden"
            >
              <CardContent className="p-6 sm:p-8">
                <div
                  role="tablist"
                  aria-label="Password reset steps"
                  className="mb-7 flex gap-1 rounded-full p-1"
                  style={{
                    backgroundColor: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  {TABS.map((t, i) => {
                    const active = tab === t.key;
                    return (
                      <button
                        key={t.key}
                        ref={(el) => {
                          tabRefs.current[i] = el;
                        }}
                        type="button"
                        role="tab"
                        id={`np-tab-${t.key}`}
                        aria-selected={active}
                        aria-controls={`np-panel-${t.key}`}
                        tabIndex={active ? 0 : -1}
                        onClick={() => setTab(t.key)}
                        onKeyDown={(e) => onTabKeyDown(e, i)}
                        className="min-h-[44px] flex-1 rounded-full px-4 text-[14px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                        style={
                          active
                            ? {
                                ...ring,
                                backgroundImage: `linear-gradient(95deg, ${brand.primaryColor}, ${brand.accentColor})`,
                                color: brand.backgroundColor,
                              }
                            : { ...ring, color: brand.neutralColor }
                        }
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>

                {/* ===== Panel: request a link ===== */}
                {tab === "request" && (
                  <div role="tabpanel" id="np-panel-request" aria-labelledby="np-tab-request">
                    {(requestStatus === "idle" || requestStatus === "sending") && (
                      <form onSubmit={submitRequest} noValidate className="np-rise">
                        <h2
                          className="text-[24px] font-bold tracking-tight text-white"
                          style={{ fontFamily: brand.fontHeading }}
                        >
                          Send me a reset link
                        </h2>
                        <p
                          className={`mt-2 max-w-[48ch] ${bodyCls}`}
                          style={{ color: brand.neutralColor }}
                        >
                          We will email a link that lets you choose a new password. It works once.
                        </p>

                        <div className="mt-7">
                          <Label
                            htmlFor="reset-email"
                            className={labelCls}
                            style={{ color: "#ffffff" }}
                          >
                            Email address
                          </Label>
                          <Input
                            id="reset-email"
                            ref={emailRef}
                            type="email"
                            name="email"
                            autoComplete="email"
                            inputMode="email"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              if (emailError) setEmailError("");
                            }}
                            aria-invalid={emailError ? "true" : "false"}
                            aria-describedby={emailError ? "reset-email-error" : "reset-email-help"}
                            className="mt-2 h-12 w-full border px-4 text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                            style={inputStyle}
                          />
                          {emailError ? (
                            <p
                              id="reset-email-error"
                              className="mt-2 flex items-start gap-2 text-[13px] font-medium"
                              style={{ color: brand.accentColor }}
                            >
                              <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                              <span>{emailError}</span>
                            </p>
                          ) : (
                            <p
                              id="reset-email-help"
                              className="mt-2 text-[13px]"
                              style={{ color: brand.neutralColor }}
                            >
                              Use the address you signed up with.
                            </p>
                          )}
                        </div>

                        <Button
                          type="submit"
                          disabled={requestStatus === "sending"}
                          aria-disabled={requestStatus === "sending"}
                          className={`mt-7 h-12 w-full text-[15px] font-bold transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                            requestStatus === "sending"
                              ? "cursor-wait opacity-70"
                              : "hover:-translate-y-px"
                          }`}
                          style={primaryBtn}
                        >
                          {requestStatus === "sending" ? "Sending your link…" : "Send reset link"}
                        </Button>
                        <p role="status" aria-live="polite" className="sr-only">
                          {requestStatus === "sending" ? "Sending your reset link" : ""}
                        </p>

                        <div
                          className="mt-6"
                          style={{ borderTop: "1px solid rgba(255,255,255,0.12)" }}
                        >
                          <button
                            type="button"
                            onClick={() => setTab("set")}
                            className="mt-5 min-h-[44px] w-full rounded text-[14px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                            style={{ ...ring, color: brand.primaryColor }}
                          >
                            I already have a reset link
                            <ChevronRight aria-hidden="true" className="ml-1 inline h-4 w-4" />
                          </button>
                        </div>
                      </form>
                    )}

                    {requestStatus === "sent" && (
                      <div className="np-rise">
                        <span
                          aria-hidden="true"
                          className="flex h-14 w-14 items-center justify-center rounded-full"
                          style={{
                            backgroundColor: hexToRgba(brand.primaryColor, 0.16),
                            border: `1px solid ${hexToRgba(brand.primaryColor, 0.4)}`,
                            color: brand.primaryColor,
                            boxShadow: `0 0 48px ${hexToRgba(brand.primaryColor, 0.35)}`,
                          }}
                        >
                          <CheckCircle className="h-7 w-7" />
                        </span>
                        <h2
                          className="mt-5 text-[24px] font-bold tracking-tight text-white"
                          style={{ fontFamily: brand.fontHeading }}
                        >
                          Check your inbox
                        </h2>
                        <p
                          role="status"
                          aria-live="polite"
                          className={`mt-2 max-w-[48ch] ${bodyCls}`}
                          style={{ color: brand.neutralColor }}
                        >
                          If an account exists for{" "}
                          <span className="font-semibold text-white">{email.trim()}</span>, a reset
                          link is on its way. It works once and expires 30 minutes after it was
                          sent.
                        </p>

                        <dl
                          className="mt-6 grid grid-cols-2 gap-px overflow-hidden"
                          style={{
                            borderRadius: brand.radius,
                            border: "1px solid rgba(255,255,255,0.12)",
                            backgroundColor: "rgba(255,255,255,0.1)",
                          }}
                        >
                          <div className="p-4" style={{ backgroundColor: brand.backgroundColor }}>
                            <dt
                              className="text-[12px] font-semibold uppercase tracking-wider"
                              style={{ color: brand.neutralColor }}
                            >
                              Sent at
                            </dt>
                            <dd
                              className="mt-1 text-[18px] font-bold text-white"
                              style={{ fontVariantNumeric: "tabular-nums" }}
                            >
                              {sentAt}
                            </dd>
                          </div>
                          <div className="p-4" style={{ backgroundColor: brand.backgroundColor }}>
                            <dt
                              className="text-[12px] font-semibold uppercase tracking-wider"
                              style={{ color: brand.neutralColor }}
                            >
                              Link valid for
                            </dt>
                            <dd
                              className="mt-1 text-[18px] font-bold text-white"
                              style={{ fontVariantNumeric: "tabular-nums" }}
                            >
                              30 min
                            </dd>
                          </div>
                        </dl>

                        <div className="mt-7 flex flex-col gap-3">
                          <Button
                            type="button"
                            onClick={submitRequest}
                            disabled={cooldown > 0}
                            aria-disabled={cooldown > 0}
                            className={`h-12 w-full text-[15px] font-bold transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                              cooldown > 0
                                ? "cursor-not-allowed opacity-60"
                                : "hover:-translate-y-px"
                            }`}
                            style={cooldown > 0 ? quietBtn : primaryBtn}
                          >
                            {cooldown > 0 ? (
                              <span style={{ fontVariantNumeric: "tabular-nums" }}>
                                You can resend in {cooldown}s
                              </span>
                            ) : (
                              "Resend the link"
                            )}
                          </Button>
                          <Button
                            type="button"
                            onClick={() => {
                              setRequestStatus("idle");
                              later(() => emailRef.current && emailRef.current.focus(), 60);
                            }}
                            className="h-12 w-full text-[15px] font-semibold transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                            style={quietBtn}
                          >
                            Use a different address
                          </Button>
                        </div>
                      </div>
                    )}

                    {requestStatus === "limited" && (
                      <div className="np-rise">
                        <span
                          aria-hidden="true"
                          className="flex h-14 w-14 items-center justify-center rounded-full"
                          style={{
                            backgroundColor: hexToRgba(brand.accentColor, 0.16),
                            border: `1px solid ${hexToRgba(brand.accentColor, 0.4)}`,
                            color: brand.accentColor,
                          }}
                        >
                          <AlertCircle className="h-7 w-7" />
                        </span>
                        <h2
                          className="mt-5 text-[24px] font-bold tracking-tight text-white"
                          style={{ fontFamily: brand.fontHeading }}
                        >
                          That is three links in an hour
                        </h2>
                        <p
                          role="status"
                          aria-live="polite"
                          className={`mt-2 max-w-[48ch] ${bodyCls}`}
                          style={{ color: brand.neutralColor }}
                        >
                          Only the newest one still works — the message sent at{" "}
                          <span
                            className="font-semibold text-white"
                            style={{ fontVariantNumeric: "tabular-nums" }}
                          >
                            {sentAt}
                          </span>
                          . We have paused sending to {email.trim()} for an hour to keep the address
                          safe. If none of them arrived, check your spam folder first.
                        </p>
                        <Button
                          type="button"
                          onClick={() => setTab("set")}
                          className="mt-7 h-12 w-full text-[15px] font-bold transition-transform hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                          style={primaryBtn}
                        >
                          I found the newest link
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {/* ===== Panel: set a new password ===== */}
                {tab === "set" && (
                  <div role="tabpanel" id="np-panel-set" aria-labelledby="np-tab-set">
                    {setStatus === "saved" ? (
                      <div className="np-rise">
                        <span
                          aria-hidden="true"
                          className="flex h-14 w-14 items-center justify-center rounded-full"
                          style={{
                            backgroundColor: hexToRgba(brand.primaryColor, 0.16),
                            border: `1px solid ${hexToRgba(brand.primaryColor, 0.4)}`,
                            color: brand.primaryColor,
                            boxShadow: `0 0 48px ${hexToRgba(brand.primaryColor, 0.35)}`,
                          }}
                        >
                          <CheckCircle className="h-7 w-7" />
                        </span>
                        <h2
                          className="mt-5 text-[24px] font-bold tracking-tight text-white"
                          style={{ fontFamily: brand.fontHeading }}
                        >
                          Password updated
                        </h2>
                        <p
                          role="status"
                          aria-live="polite"
                          className={`mt-2 max-w-[48ch] ${bodyCls}`}
                          style={{ color: brand.neutralColor }}
                        >
                          Sign in with your new password now. The link you used has been retired,
                          and any older reset links for this account no longer work.
                        </p>
                        <Button
                          type="button"
                          onClick={() => navigate("sign-in")}
                          className="mt-7 h-12 w-full text-[15px] font-bold transition-transform hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                          style={primaryBtn}
                        >
                          Go to sign in
                        </Button>
                      </div>
                    ) : linkState === "expired" ? (
                      <div className="np-rise">
                        <span
                          aria-hidden="true"
                          className="flex h-14 w-14 items-center justify-center rounded-full"
                          style={{
                            backgroundColor: hexToRgba(brand.accentColor, 0.16),
                            border: `1px solid ${hexToRgba(brand.accentColor, 0.4)}`,
                            color: brand.accentColor,
                          }}
                        >
                          <X className="h-7 w-7" />
                        </span>
                        <h2
                          className="mt-5 text-[24px] font-bold tracking-tight text-white"
                          style={{ fontFamily: brand.fontHeading }}
                        >
                          This link cannot be used
                        </h2>
                        <p
                          role="status"
                          aria-live="polite"
                          className={`mt-2 max-w-[48ch] ${bodyCls}`}
                          style={{ color: brand.neutralColor }}
                        >
                          It has either been used already or passed its 30 minutes. Your password
                          has not changed. Ask for a fresh link and we will send a new one straight
                          away.
                        </p>
                        <Button
                          type="button"
                          onClick={requestFresh}
                          className="mt-7 h-12 w-full text-[15px] font-bold transition-transform hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                          style={primaryBtn}
                        >
                          Send me a new link
                        </Button>
                        <Button
                          type="button"
                          onClick={() => navigate("sign-in")}
                          className="mt-3 h-12 w-full text-[15px] font-semibold transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                          style={quietBtn}
                        >
                          Back to sign in
                        </Button>
                      </div>
                    ) : (
                      <form onSubmit={submitPassword} noValidate className="np-rise">
                        <div
                          className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                          style={{
                            borderRadius: brand.radius,
                            backgroundColor: hexToRgba(brand.primaryColor, 0.1),
                            border: `1px solid ${hexToRgba(brand.primaryColor, 0.3)}`,
                          }}
                        >
                          <span
                            className="flex items-center gap-2 text-[13px] font-semibold"
                            style={{ color: brand.primaryColor }}
                          >
                            <Check aria-hidden="true" className="h-4 w-4" />
                            Link verified for {MASKED_RECIPIENT}
                          </span>
                          <span
                            className="flex items-center gap-1.5 text-[13px] font-semibold text-white"
                            style={{ fontVariantNumeric: "tabular-nums" }}
                          >
                            <Clock
                              aria-hidden="true"
                              className="h-4 w-4"
                              style={{ color: brand.neutralColor }}
                            />
                            Expires in {mmss}
                          </span>
                        </div>

                        <h2
                          className="mt-6 text-[24px] font-bold tracking-tight text-white"
                          style={{ fontFamily: brand.fontHeading }}
                        >
                          Choose a new password
                        </h2>
                        <p
                          className={`mt-2 max-w-[48ch] ${bodyCls}`}
                          style={{ color: brand.neutralColor }}
                        >
                          Pick something you have not used here before. We store it hashed, never as
                          text.
                        </p>

                        <div className="mt-6">
                          <Label
                            htmlFor="new-password"
                            className={labelCls}
                            style={{ color: "#ffffff" }}
                          >
                            New password
                          </Label>
                          <Input
                            id="new-password"
                            type={showPw ? "text" : "password"}
                            name="new-password"
                            autoComplete="new-password"
                            value={pw}
                            onChange={(e) => {
                              setPw(e.target.value);
                              if (formError) setFormError("");
                            }}
                            aria-describedby="pw-rules pw-strength"
                            className="mt-2 h-12 w-full border px-4 text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                            style={inputStyle}
                          />
                        </div>

                        {/* Signature pulse-bar strength meter */}
                        <div id="pw-strength" className="mt-4">
                          <div className="flex items-end gap-1.5" aria-hidden="true">
                            {[0, 1, 2, 3].map((i) => (
                              <span
                                key={i}
                                className="h-2 flex-1 rounded-full transition-all duration-300"
                                style={
                                  i < strength
                                    ? {
                                        backgroundImage: `linear-gradient(90deg, ${brand.primaryColor}, ${brand.accentColor})`,
                                        boxShadow: `0 0 16px ${hexToRgba(brand.accentColor, 0.5)}`,
                                      }
                                    : { backgroundColor: "rgba(255,255,255,0.12)" }
                                }
                              />
                            ))}
                          </div>
                          <p className="mt-2 text-[13px]" style={{ color: brand.neutralColor }}>
                            Strength:{" "}
                            <span className="font-semibold text-white">
                              {pw.length === 0 ? "Nothing typed yet" : STRENGTH_LABELS[strength]}
                            </span>
                          </p>
                        </div>

                        <ul id="pw-rules" className="mt-4 space-y-2">
                          {PASSWORD_RULES.map((rule, i) => (
                            <li key={rule.id} className="flex items-center gap-2 text-[13px]">
                              {met[i] ? (
                                <Check
                                  aria-hidden="true"
                                  className="h-4 w-4 shrink-0"
                                  style={{ color: brand.primaryColor }}
                                />
                              ) : (
                                <X
                                  aria-hidden="true"
                                  className="h-4 w-4 shrink-0"
                                  style={{ color: brand.neutralColor }}
                                />
                              )}
                              <span style={{ color: met[i] ? "#ffffff" : brand.neutralColor }}>
                                {rule.label}
                                <span className="sr-only">
                                  {met[i] ? " — met" : " — not met yet"}
                                </span>
                              </span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-6">
                          <Label
                            htmlFor="confirm-password"
                            className={labelCls}
                            style={{ color: "#ffffff" }}
                          >
                            Confirm new password
                          </Label>
                          <Input
                            id="confirm-password"
                            type={showPw ? "text" : "password"}
                            name="confirm-password"
                            autoComplete="new-password"
                            value={pw2}
                            onChange={(e) => {
                              setPw2(e.target.value);
                              if (formError) setFormError("");
                            }}
                            aria-invalid={formError ? "true" : "false"}
                            aria-describedby={formError ? "pw-form-error" : undefined}
                            className="mt-2 h-12 w-full border px-4 text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                            style={inputStyle}
                          />
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-4">
                          <Label
                            htmlFor="show-password"
                            className="text-[14px] font-medium"
                            style={{ color: brand.neutralColor }}
                          >
                            Show what I am typing
                          </Label>
                          <Switch checked={showPw} onChange={setShowPw} />
                        </div>

                        {formError && (
                          <p
                            id="pw-form-error"
                            role="alert"
                            className="mt-5 flex items-start gap-2 px-4 py-3 text-[13px] font-medium"
                            style={{
                              borderRadius: brand.radius,
                              backgroundColor: hexToRgba(brand.accentColor, 0.12),
                              border: `1px solid ${hexToRgba(brand.accentColor, 0.38)}`,
                              color: "#ffffff",
                            }}
                          >
                            <AlertCircle
                              aria-hidden="true"
                              className="mt-0.5 h-4 w-4 shrink-0"
                              style={{ color: brand.accentColor }}
                            />
                            <span>{formError}</span>
                          </p>
                        )}

                        <Button
                          type="submit"
                          disabled={setStatus === "saving"}
                          aria-disabled={setStatus === "saving"}
                          className={`mt-6 h-12 w-full text-[15px] font-bold transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                            setStatus === "saving"
                              ? "cursor-wait opacity-70"
                              : "hover:-translate-y-px"
                          }`}
                          style={primaryBtn}
                        >
                          {setStatus === "saving" ? "Updating your password…" : "Update password"}
                        </Button>
                        <p role="status" aria-live="polite" className="sr-only">
                          {setStatus === "saving" ? "Updating your password" : ""}
                        </p>

                        <div
                          className="mt-6"
                          style={{ borderTop: "1px solid rgba(255,255,255,0.12)" }}
                        >
                          <button
                            type="button"
                            onClick={() => setLinkState("expired")}
                            className="mt-5 min-h-[44px] w-full rounded text-[14px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                            style={{ ...ring, color: brand.primaryColor }}
                          >
                            My link was refused or has expired
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            <p
              className="mt-6 px-2 text-[13px] leading-[1.6]"
              style={{ color: brand.neutralColor }}
            >
              Resetting your password does not touch your notes. Sessions on other devices stay
              signed in until they expire.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
