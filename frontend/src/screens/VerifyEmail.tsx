// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";
import { useSearchParams } from "react-router-dom";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";

const { Button, Input, Label } = UI;

const { FileText, Clock, ArrowRight, AlertCircle, CheckCircle } = Icons;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const GENERIC_INVALID_MESSAGE =
  "This verification link is invalid, expired, or already used. Request a new one.";

export default function Screen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  // checking | verified | invalid | no-token
  const [phase, setPhase] = React.useState(token ? "checking" : "no-token");
  const [verifiedEmail, setVerifiedEmail] = React.useState("");
  const [invalidMessage, setInvalidMessage] = React.useState(GENERIC_INVALID_MESSAGE);

  const [email, setEmail] = React.useState("");
  const [fieldError, setFieldError] = React.useState(null);
  const [resend, setResend] = React.useState("idle"); // idle | sending | sent | error
  const [resendMessage, setResendMessage] = React.useState("");

  React.useEffect(() => {
    if (!token) {
      setPhase("no-token");
      return undefined;
    }
    let cancelled = false;
    setPhase("checking");
    api.POST("/auth/verify-email", { body: { token } }).then(({ data, error }) => {
      if (cancelled) return;
      if (data) {
        setVerifiedEmail(data.email);
        setPhase("verified");
      } else {
        setInvalidMessage(error?.detail ?? GENERIC_INVALID_MESSAGE);
        setPhase("invalid");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [token]);

  function handleResend(e) {
    e.preventDefault();
    if (resend === "sending") return;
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
    setResend("sending");
    api.POST("/auth/resend-verification", { body: { email: value } }).then(({ data, error }) => {
      if (data) {
        setResendMessage(data.message);
        setResend("sent");
      } else {
        setResendMessage(
          error?.detail ?? "Something went wrong sending the link. Try again in a moment.",
        );
        setResend("error");
      }
    });
  }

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

  const primaryBtn = {
    backgroundImage:
      "linear-gradient(100deg, " + brand.primaryColor + ", " + brand.accentColor + ")",
    color: brand.backgroundColor,
    borderRadius: brand.radius,
    border: "none",
    fontWeight: 700,
  };

  const seal = (tone, icon) => (
    <span
      className="relative inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full"
      style={{
        backgroundColor: "rgba(255,255,255,0.06)",
        border: "1px solid " + hair,
        color: tone,
      }}
    >
      {icon}
    </span>
  );

  function renderResendForm() {
    return (
      <form onSubmit={handleResend} noValidate className="mt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <Label
              htmlFor="verify-email-address"
              className="mb-2 block text-[13px] font-semibold uppercase tracking-[0.08em]"
              style={{ color: muted }}
            >
              Send a new link to
            </Label>
            <Input
              id="verify-email-address"
              data-testid="verify-email-address-input"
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
            data-testid="verify-email-resend-submit"
            disabled={resend === "sending"}
            className="h-12 w-full px-6 text-[15px] sm:w-auto"
            style={{
              ...primaryBtn,
              opacity: resend === "sending" ? 0.55 : 1,
              cursor: resend === "sending" ? "not-allowed" : "pointer",
            }}
          >
            {resend === "sending" ? "Sending…" : "Send a new link"}
          </Button>
        </div>

        {fieldError ? (
          <p
            data-testid="verify-email-field-error"
            className="mt-3 flex items-start gap-2 text-[13px] leading-relaxed"
            style={{ color: brand.accentColor }}
          >
            <AlertCircle className="mt-[2px] h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{fieldError}</span>
          </p>
        ) : null}

        <div aria-live="polite" className="mt-6">
          {resend === "sent" ? (
            <div
              data-testid="verify-email-resend-sent"
              className="flex items-start gap-3 p-4"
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
              <p className="text-[14px] leading-relaxed" style={{ color: bodyText }}>
                {resendMessage}
              </p>
            </div>
          ) : null}

          {resend === "error" ? (
            <div
              data-testid="verify-email-resend-error"
              className="flex items-start gap-3 p-4"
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
              <p className="text-[14px] leading-relaxed" style={{ color: bodyText }}>
                {resendMessage}
              </p>
            </div>
          ) : null}
        </div>
      </form>
    );
  }

  function renderPanel() {
    if (phase === "checking") {
      return (
        <div
          data-testid="verify-email-checking"
          className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8"
        >
          {seal(brand.primaryColor, <Clock className="h-7 w-7" aria-hidden="true" />)}
          <div className="min-w-0">
            <h2
              className="text-2xl font-bold sm:text-[28px]"
              style={{ fontFamily: brand.fontHeading, letterSpacing: "-0.01em" }}
            >
              Checking your verification link…
            </h2>
            <p className="mt-3 max-w-[58ch] text-[15px] leading-relaxed" style={{ color: muted }}>
              Reading the token in the address and matching it to your account. This takes a second.
            </p>
          </div>
        </div>
      );
    }

    if (phase === "verified") {
      return (
        <div data-testid="verify-email-success">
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
                <span style={{ color: bodyText }}>{verifiedEmail}</span> is confirmed and the
                account is active. Sign in and your notes list is waiting.
              </p>
            </div>
          </div>
          <div className="mt-8">
            <Button
              data-testid="verify-email-sign-in"
              className="h-12 w-full px-6 text-[15px] sm:w-auto"
              style={primaryBtn}
              onClick={() => navigate("sign-in")}
            >
              Sign in to my notes
              <ArrowRight className="ml-2 inline h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      );
    }

    if (phase === "invalid") {
      return (
        <div data-testid="verify-email-invalid">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
            {seal(brand.accentColor, <AlertCircle className="h-7 w-7" aria-hidden="true" />)}
            <div className="min-w-0">
              <h2
                className="text-2xl font-bold sm:text-[30px]"
                style={{ fontFamily: brand.fontHeading, letterSpacing: "-0.01em" }}
              >
                This link no longer works
              </h2>
              <p className="mt-3 max-w-[58ch] text-[15px] leading-relaxed" style={{ color: muted }}>
                {invalidMessage}
              </p>
            </div>
          </div>
          {renderResendForm()}
        </div>
      );
    }

    // no-token: arrived without a link, e.g. straight after registering.
    return (
      <div data-testid="verify-email-no-token">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
          {seal(brand.primaryColor, <Clock className="h-7 w-7" aria-hidden="true" />)}
          <div className="min-w-0">
            <h2
              className="text-2xl font-bold sm:text-[28px]"
              style={{ fontFamily: brand.fontHeading, letterSpacing: "-0.01em" }}
            >
              Open the link we sent you
            </h2>
            <p className="mt-3 max-w-[58ch] text-[15px] leading-relaxed" style={{ color: muted }}>
              Find the verification email in your inbox and open its link. Didn't get it? Request a
              new one below.
            </p>
          </div>
        </div>
        {renderResendForm()}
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
      `}</style>

      <div className="relative mx-auto w-full max-w-[720px]">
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

        <section aria-label="Verification status" className="mt-10 p-6 sm:p-8" style={cardStyle}>
          {renderPanel()}
        </section>
      </div>
    </div>
  );
}
