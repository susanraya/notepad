// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const { Button, Input, Label, Badge, Separator, Empty } = UI;

const { Check, X, FileText, Clock, ArrowLeft, ArrowRight, AlertCircle, CheckCircle } = Icons;

const ACCOUNT_EMAIL = "mira.okonkwo@fieldnotes.co";

const LINK = {
  token: "tok_9f31c4",
  purpose: "verify_email",
  sentAt: "1 Dec 2026, 09:12",
  expiredAt: "2 Dec 2026, 09:12",
  lifetime: "24 hours",
};

const INITIAL_ATTEMPTS = [
  {
    id: "tok_9f31c4",
    time: "1 Dec, 09:12",
    to: "mira.okonkwo@fieldnotes.co",
    status: "Delivered",
    note: "The link you opened — its 24 hour window closed at 09:12 today.",
  },
  {
    id: "tok_7a08de",
    time: "30 Nov, 18:40",
    to: "m.okonkwo@fieldnote.co",
    status: "Bounced",
    note: "Mailbox not found (SMTP 550). The domain was mistyped.",
  },
  {
    id: "tok_41bb90",
    time: "29 Nov, 17:08",
    to: "mira.okonkwo@fieldnotes.co",
    status: "Delivered",
    note: "First link, sent the moment the account was created. Not opened.",
  },
];

const TIPS = [
  "Look in Spam and Promotions for mail from verify@notepad.email.",
  "Add that address to your contacts so the next one lands in the inbox.",
  "On a work address? Your IT filter may hold it for a few minutes.",
];

const STATUS_STYLE = {
  Delivered: { tint: "rgba(34,211,238,0.14)", line: "rgba(34,211,238,0.45)", key: "delivered" },
  Queued: { tint: "rgba(255,255,255,0.08)", line: "rgba(255,255,255,0.22)", key: "queued" },
  Bounced: { tint: "rgba(232,121,249,0.16)", line: "rgba(232,121,249,0.5)", key: "bounced" },
};

const clockNow = () => {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return hh + ":" + mm;
};

const dayStamp = () => {
  const d = new Date();
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return d.getDate() + " " + months[d.getMonth()] + ", " + clockNow();
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Screen() {
  const navigate = useNavigate();
  const [phase, setPhase] = React.useState("checking"); // checking | expired | verifying-again | verified
  const [resend, setResend] = React.useState("idle"); // idle | sending | sent | error
  const [email, setEmail] = React.useState(ACCOUNT_EMAIL);
  const [fieldError, setFieldError] = React.useState(null);
  const [sendError, setSendError] = React.useState(null);
  const [sentTo, setSentTo] = React.useState(null);
  const [cooldown, setCooldown] = React.useState(0);
  const [sendCount, setSendCount] = React.useState(0);
  const [attempts, setAttempts] = React.useState(INITIAL_ATTEMPTS);
  const [refreshed, setRefreshed] = React.useState(clockNow());

  // The link in the address bar is checked against email_tokens on arrival.
  React.useEffect(() => {
    const t = setTimeout(() => setPhase("expired"), 1500);
    return () => clearTimeout(t);
  }, []);

  React.useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const sendTimer = React.useRef(null);
  const queueTimer = React.useRef(null);
  const checkTimer = React.useRef(null);
  React.useEffect(
    () => () => {
      [sendTimer, queueTimer, checkTimer].forEach((r) => r.current && clearTimeout(r.current));
    },
    [],
  );

  const hair = "rgba(255,255,255,0.13)";
  const glass = "rgba(255,255,255,0.065)";
  const bodyText = "rgba(255,255,255,0.93)";
  const muted = brand.neutralColor;

  const cardStyle = {
    backgroundColor: glass,
    border: "1px solid " + hair,
    borderRadius: brand.radius,
    backdropFilter: "blur(18px)",
  };

  function handleResend(e) {
    e.preventDefault();
    if (resend === "sending" || cooldown > 0) return;
    const value = email.trim();
    if (!value) {
      setFieldError("Type the address you registered with so we know where to send it.");
      return;
    }
    if (!EMAIL_RE.test(value)) {
      setFieldError(
        "That isn't a complete email address — check for a missing @ or a typo in the domain.",
      );
      return;
    }
    setFieldError(null);
    setSendError(null);
    setResend("sending");
    sendTimer.current = setTimeout(() => {
      if (sendCount >= 2) {
        setResend("error");
        setSendError(
          "We've already sent two links to " +
            value +
            " in the last few minutes. To keep the mailbox safe we pause for an hour — try the newest link in your inbox first.",
        );
        return;
      }
      const id = "tok_" + Math.random().toString(36).slice(2, 8);
      setSendCount((c) => c + 1);
      setSentTo(value);
      setResend("sent");
      setCooldown(45);
      setRefreshed(clockNow());
      setAttempts((rows) => [
        {
          id,
          time: dayStamp(),
          to: value,
          status: "Queued",
          note: "Handed to the mail provider, waiting for delivery.",
          fresh: true,
        },
        ...rows,
      ]);
      queueTimer.current = setTimeout(() => {
        setAttempts((rows) =>
          rows.map((r) =>
            r.id === id
              ? {
                  ...r,
                  status: "Delivered",
                  note: "Accepted by the receiving server. Valid for " + LINK.lifetime + ".",
                }
              : r,
          ),
        );
        setRefreshed(clockNow());
      }, 2600);
    }, 1100);
  }

  function handleCheckAgain() {
    if (phase === "verifying-again") return;
    setPhase("verifying-again");
    checkTimer.current = setTimeout(() => setPhase("verified"), 1300);
  }

  const primaryBtn = {
    backgroundImage:
      "linear-gradient(100deg, " + brand.primaryColor + ", " + brand.accentColor + ")",
    color: brand.backgroundColor,
    borderRadius: brand.radius,
    border: "none",
    boxShadow: "0 18px 50px -14px " + brand.accentColor + "99",
    fontWeight: 700,
  };

  const quietBtn = {
    backgroundColor: "transparent",
    color: bodyText,
    border: "1px solid " + hair,
    borderRadius: brand.radius,
    fontWeight: 600,
  };

  const seal = (tone, icon) => (
    <span className="relative inline-flex h-20 w-20 shrink-0 items-center justify-center sm:h-24 sm:w-24">
      <span className="np-ring np-anim" style={{ borderColor: tone }} aria-hidden="true" />
      <span
        className="np-ring np-anim np-ring-2"
        style={{ borderColor: tone }}
        aria-hidden="true"
      />
      <span
        className="relative inline-flex h-14 w-14 items-center justify-center rounded-full sm:h-16 sm:w-16"
        style={{
          backgroundColor: "rgba(255,255,255,0.06)",
          border: "1px solid " + hair,
          boxShadow: "0 0 56px -6px " + tone + "88",
          color: tone,
        }}
      >
        {icon}
      </span>
    </span>
  );

  function renderPanel() {
    if (phase === "checking" || phase === "verifying-again") {
      const again = phase === "verifying-again";
      return (
        <div className="np-in flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
          {seal(brand.primaryColor, <Clock className="h-7 w-7" aria-hidden="true" />)}
          <div className="min-w-0">
            <h2
              className="text-2xl font-bold sm:text-[28px]"
              style={{ fontFamily: brand.fontHeading, letterSpacing: "-0.01em" }}
            >
              {again ? "Checking your new link…" : "Checking your verification link…"}
            </h2>
            <p className="mt-3 max-w-[58ch] text-[15px] leading-relaxed" style={{ color: muted }}>
              {again
                ? "Matching the link you just opened against this account."
                : "Reading the token in the address and matching it to your account. This takes a second."}
            </p>
            <p
              className="mt-4 font-mono text-[13px] tabular-nums"
              style={{ color: "rgba(255,255,255,0.55)" }}
            >
              {LINK.purpose} · {LINK.token}…
            </p>
          </div>
        </div>
      );
    }

    if (phase === "verified") {
      return (
        <div className="np-in">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
            {seal(brand.primaryColor, <CheckCircle className="h-8 w-8" aria-hidden="true" />)}
            <div className="min-w-0">
              <h2
                className="text-2xl font-bold sm:text-[30px]"
                style={{ fontFamily: brand.fontHeading, letterSpacing: "-0.01em" }}
              >
                Email verified
              </h2>
              <p className="mt-3 max-w-[58ch] text-[15px] leading-relaxed" style={{ color: muted }}>
                <span style={{ color: bodyText }}>{sentTo || ACCOUNT_EMAIL}</span> is confirmed and
                the account is active. Sign in and your notes list is waiting — it's empty until you
                write the first one.
              </p>
            </div>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              className="h-12 w-full px-6 text-[15px] sm:w-auto"
              style={primaryBtn}
              onClick={() => navigate("sign-in")}
            >
              Sign in to my notes
              <ArrowRight className="ml-2 inline h-4 w-4" aria-hidden="true" />
            </Button>
            <p className="text-[13px] tabular-nums" style={{ color: "rgba(255,255,255,0.5)" }}>
              Verified {dayStamp()}
            </p>
          </div>
        </div>
      );
    }

    // expired
    return (
      <div className="np-in">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
          {seal(brand.accentColor, <AlertCircle className="h-7 w-7" aria-hidden="true" />)}
          <div className="min-w-0">
            <h2
              className="text-2xl font-bold sm:text-[30px]"
              style={{ fontFamily: brand.fontHeading, letterSpacing: "-0.01em" }}
            >
              This link has expired
            </h2>
            <p className="mt-3 max-w-[58ch] text-[15px] leading-relaxed" style={{ color: muted }}>
              Verification links last {LINK.lifetime}. The one you opened was sent on{" "}
              <span className="tabular-nums" style={{ color: bodyText }}>
                {LINK.sentAt}
              </span>{" "}
              and closed at{" "}
              <span className="tabular-nums" style={{ color: bodyText }}>
                {LINK.expiredAt}
              </span>
              . Nothing is lost — send yourself a fresh one below.
            </p>
          </div>
        </div>

        <div className="my-8">
          <Separator className="opacity-0" />
          <div style={{ height: 1, backgroundColor: hair }} />
        </div>

        <form onSubmit={handleResend} noValidate>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <Label
                htmlFor="verify-email"
                className="mb-2 block text-[13px] font-semibold uppercase tracking-[0.08em]"
                style={{ color: muted }}
              >
                Send the new link to
              </Label>
              <Input
                id="verify-email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldError) setFieldError(null);
                }}
                aria-invalid={fieldError ? "true" : undefined}
                aria-describedby={fieldError ? "verify-email-error" : "verify-email-help"}
                className="h-12 w-full px-4 text-[15px]"
                style={{
                  backgroundColor: "rgba(255,255,255,0.05)",
                  border: "1px solid " + (fieldError ? brand.accentColor : hair),
                  borderRadius: brand.radius,
                  color: bodyText,
                }}
              />
            </div>
            <Button
              type="submit"
              disabled={resend === "sending" || cooldown > 0}
              className="h-12 w-full px-6 text-[15px] transition-transform duration-200 hover:-translate-y-[1px] disabled:translate-y-0 sm:w-auto"
              style={{
                ...primaryBtn,
                opacity: resend === "sending" || cooldown > 0 ? 0.55 : 1,
                cursor: resend === "sending" || cooldown > 0 ? "not-allowed" : "pointer",
              }}
            >
              {resend === "sending" ? (
                <span className="np-anim np-breathe">Sending…</span>
              ) : cooldown > 0 ? (
                <span className="tabular-nums">
                  Resend in 0:{String(cooldown).padStart(2, "0")}
                </span>
              ) : (
                "Send a new link"
              )}
            </Button>
          </div>

          {fieldError ? (
            <p
              id="verify-email-error"
              className="np-in mt-3 flex items-start gap-2 text-[13px] leading-relaxed"
              style={{ color: brand.accentColor }}
            >
              <AlertCircle className="mt-[2px] h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{fieldError}</span>
            </p>
          ) : (
            <p
              id="verify-email-help"
              className="mt-3 text-[13px] leading-relaxed"
              style={{ color: "rgba(255,255,255,0.5)" }}
            >
              Registered a different address?{" "}
              <button
                type="button"
                onClick={() => navigate("register")}
                className="underline underline-offset-4 transition-colors duration-200"
                style={{ color: brand.primaryColor }}
              >
                Create the account again
              </button>
              .
            </p>
          )}
        </form>

        <div aria-live="polite" className="mt-6">
          {resend === "sent" ? (
            <div
              className="np-in flex items-start gap-3 p-4"
              style={{
                backgroundColor: "rgba(34,211,238,0.10)",
                border: "1px solid rgba(34,211,238,0.35)",
                borderRadius: brand.radius,
              }}
            >
              <CheckCircle
                className="mt-[2px] h-5 w-5 shrink-0"
                style={{ color: brand.primaryColor }}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-[15px] font-semibold" style={{ color: bodyText }}>
                  New link on its way to {sentTo}
                </p>
                <p
                  className="mt-1 text-[13px] leading-relaxed tabular-nums"
                  style={{ color: muted }}
                >
                  Sent {dayStamp()} and good for {LINK.lifetime}. It usually arrives inside a minute
                  — watch the delivery log for confirmation.
                </p>
              </div>
            </div>
          ) : null}

          {resend === "error" ? (
            <div
              className="np-in flex items-start gap-3 p-4"
              style={{
                backgroundColor: "rgba(232,121,249,0.10)",
                border: "1px solid rgba(232,121,249,0.38)",
                borderRadius: brand.radius,
              }}
            >
              <AlertCircle
                className="mt-[2px] h-5 w-5 shrink-0"
                style={{ color: brand.accentColor }}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-[15px] font-semibold" style={{ color: bodyText }}>
                  Too many links, too fast
                </p>
                <p className="mt-1 text-[13px] leading-relaxed" style={{ color: muted }}>
                  {sendError}
                </p>
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            type="button"
            onClick={handleCheckAgain}
            className="h-12 w-full px-5 text-[15px] transition-colors duration-200 sm:w-auto"
            style={quietBtn}
          >
            <Check className="mr-2 inline h-4 w-4" aria-hidden="true" />
            I've opened the new link
          </Button>
          <Button
            type="button"
            onClick={() => navigate("sign-in")}
            className="h-12 w-full px-5 text-[15px] transition-colors duration-200 sm:w-auto"
            style={{ ...quietBtn, border: "1px solid transparent", color: muted }}
          >
            <ArrowLeft className="mr-2 inline h-4 w-4" aria-hidden="true" />
            Back to sign in
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="np-root relative min-h-screen w-full overflow-hidden px-4 py-10 sm:px-8 sm:py-14"
      style={{
        backgroundColor: brand.backgroundColor,
        fontFamily: brand.fontBody,
        color: bodyText,
        "--np-focus": brand.primaryColor,
      }}
    >
      <style>{`
        .np-root *:focus-visible { outline: 2px solid var(--np-focus); outline-offset: 3px; border-radius: 10px; }
        @keyframes npPulse { 0% { transform: scale(.66); opacity: .6 } 70% { opacity: 0 } 100% { transform: scale(1.85); opacity: 0 } }
        .np-ring { position: absolute; inset: 12%; border-radius: 9999px; border-width: 1px; border-style: solid; animation: npPulse 2.8s cubic-bezier(.2,.6,.3,1) infinite; }
        .np-ring-2 { animation-delay: 1.4s; }
        @keyframes npIn { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
        .np-in { animation: npIn .38s ease-out both; }
        @keyframes npBreathe { 0%,100% { opacity: 1 } 50% { opacity: .55 } }
        .np-breathe { animation: npBreathe 1.1s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .np-root *, .np-root *::before, .np-root *::after { animation: none !important; transition: none !important; }
        }
      `}</style>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-40 h-[420px] w-[420px] rounded-full"
        style={{
          background: "radial-gradient(circle, " + brand.primaryColor + "33, transparent 68%)",
          filter: "blur(60px)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 right-[-120px] h-[460px] w-[460px] rounded-full"
        style={{
          background: "radial-gradient(circle, " + brand.accentColor + "2e, transparent 68%)",
          filter: "blur(70px)",
        }}
      />

      <div className="relative mx-auto w-full max-w-[1080px]">
        <div className="flex items-center gap-2.5">
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl"
            style={{
              backgroundImage:
                "linear-gradient(135deg, " + brand.primaryColor + ", " + brand.accentColor + ")",
              color: brand.backgroundColor,
            }}
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
          </span>
          <span
            className="text-[15px] font-bold tracking-[0.14em] uppercase"
            style={{ fontFamily: brand.fontHeading }}
          >
            Notepad
          </span>
        </div>

        <header className="mt-10 max-w-[62ch]">
          <p
            className="text-[13px] font-semibold uppercase tracking-[0.18em]"
            style={{ color: brand.primaryColor }}
          >
            Step 2 of 2 · Activate your account
          </p>
          <h1
            className="mt-3 text-[34px] font-extrabold leading-[1.1] sm:text-[42px]"
            style={{ fontFamily: brand.fontHeading, letterSpacing: "-0.025em" }}
          >
            Verify your email
          </h1>
          <p className="mt-4 text-[16px] leading-relaxed" style={{ color: muted }}>
            Your notes stay private to this account, so we confirm the address before the first
            sign-in.
          </p>
        </header>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
          <section
            aria-label="Verification status"
            className="p-6 sm:p-8"
            style={{ ...cardStyle, boxShadow: "0 40px 90px -40px " + brand.accentColor + "5c" }}
          >
            {renderPanel()}
          </section>

          <div className="flex flex-col gap-6">
            <section aria-labelledby="tips-heading" className="p-6" style={cardStyle}>
              <h2
                id="tips-heading"
                className="text-[17px] font-bold"
                style={{ fontFamily: brand.fontHeading }}
              >
                If it hasn't arrived
              </h2>
              <ol className="mt-4 space-y-3">
                {TIPS.map((tip, i) => (
                  <li
                    key={tip}
                    className="flex gap-3 text-[14px] leading-relaxed"
                    style={{ color: muted }}
                  >
                    <span
                      className="mt-[1px] inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-bold tabular-nums"
                      style={{
                        backgroundColor: "rgba(255,255,255,0.07)",
                        border: "1px solid " + hair,
                        color: brand.primaryColor,
                      }}
                    >
                      {i + 1}
                    </span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="log-heading" className="p-6" style={cardStyle}>
              <div className="flex items-baseline justify-between gap-3">
                <h2
                  id="log-heading"
                  className="text-[17px] font-bold"
                  style={{ fontFamily: brand.fontHeading }}
                >
                  Delivery log
                </h2>
                <span
                  className="text-[12px] font-semibold tabular-nums"
                  style={{ color: "rgba(255,255,255,0.45)" }}
                >
                  {attempts.length} sends
                </span>
              </div>

              {attempts.length === 0 ? (
                <div className="mt-4">
                  <Empty
                    title="No links sent yet"
                    description="Once you request a verification link, every send and its delivery result shows up here."
                  />
                </div>
              ) : (
                <ul className="mt-4" aria-live="polite">
                  {attempts.map((a, i) => {
                    const s = STATUS_STYLE[a.status] || STATUS_STYLE.Queued;
                    return (
                      <li
                        key={a.id}
                        className={a.fresh ? "np-in py-4" : "py-4"}
                        style={{ borderTop: i === 0 ? "none" : "1px solid " + hair }}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span
                            className="text-[13px] font-semibold tabular-nums"
                            style={{ color: bodyText }}
                          >
                            {a.time}
                          </span>
                          <Badge
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.06em]"
                            style={{
                              backgroundColor: s.tint,
                              border: "1px solid " + s.line,
                              color: bodyText,
                              borderRadius: 999,
                            }}
                          >
                            {a.status === "Delivered" ? (
                              <Check className="h-3 w-3" aria-hidden="true" />
                            ) : a.status === "Bounced" ? (
                              <X className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <Clock className="h-3 w-3" aria-hidden="true" />
                            )}
                            {a.status}
                          </Badge>
                        </div>
                        <p
                          className="mt-1 truncate text-[13px]"
                          style={{ color: bodyText }}
                          title={a.to}
                        >
                          {a.to}
                        </p>
                        <p className="mt-1 text-[12px] leading-relaxed" style={{ color: muted }}>
                          {a.note}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}

              <div style={{ height: 1, backgroundColor: hair }} />
              <p
                className="mt-3 flex items-center gap-2 text-[12px] tabular-nums"
                style={{ color: "rgba(255,255,255,0.45)" }}
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Provider status refreshed {refreshed} · updates every 30s
              </p>
            </section>
          </div>
        </div>

        <footer
          className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px]"
          style={{ color: muted }}
        >
          <span>
            Signed up by mistake? Close the tab — unverified accounts are deleted after 7 days.
          </span>
          <button
            type="button"
            onClick={() => navigate("password-reset")}
            className="underline underline-offset-4 transition-colors duration-200"
            style={{ color: brand.primaryColor }}
          >
            Reset a forgotten password
          </button>
        </footer>
      </div>
    </div>
  );
}
