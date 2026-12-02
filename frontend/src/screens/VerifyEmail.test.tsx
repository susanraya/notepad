import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { api } from "@/api/client";

import Screen from "./VerifyEmail";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn() },
}));

vi.mock("@/lib/navigate", () => ({
  useNavigate: () => vi.fn(),
}));

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Screen />
    </MemoryRouter>,
  );
}

describe("VerifyEmail screen", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
  });

  it("[AC-005] marks the email verified and offers sign-in when the link is valid", async () => {
    const email = `verified-${crypto.randomUUID()}@example.com`;
    vi.mocked(api.POST).mockResolvedValue({
      data: { email, message: "Your email is verified. You can now sign in." },
      error: undefined,
      response: { ok: true, status: 200 },
    });

    renderAt("/verify-email?token=tok_valid");

    await waitFor(() => expect(screen.getByTestId("verify-email-success")).toBeInTheDocument());
    expect(api.POST).toHaveBeenCalledWith("/auth/verify-email", {
      body: { token: "tok_valid" },
    });
    expect(screen.getByText(new RegExp(email))).toBeInTheDocument();
    expect(screen.getByTestId("verify-email-sign-in")).toBeInTheDocument();
  });

  it("[AC-006] refuses an expired or already-used link and offers a resend", async () => {
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: {
        detail: "This verification link is invalid, expired, or already used. Request a new one.",
      },
      response: { ok: false, status: 400 },
    });

    renderAt("/verify-email?token=tok_used");

    await waitFor(() => expect(screen.getByTestId("verify-email-invalid")).toBeInTheDocument());
    expect(
      screen.getByText(
        "This verification link is invalid, expired, or already used. Request a new one.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("verify-email-success")).toBeNull();
    // The resend form is offered right there (AC-006, NFR-004).
    expect(screen.getByTestId("verify-email-resend-submit")).toBeInTheDocument();
  });

  it("[AC-006] sends a fresh verification link on request and shows the generic confirmation", async () => {
    const user = userEvent.setup();
    vi.mocked(api.POST)
      .mockResolvedValueOnce({
        data: undefined,
        error: { detail: "This verification link is invalid, expired, or already used." },
        response: { ok: false, status: 400 },
      })
      .mockResolvedValueOnce({
        data: {
          message: "If an account with that email exists, a verification email has been sent.",
        },
        error: undefined,
        response: { ok: true, status: 200 },
      });

    renderAt("/verify-email?token=tok_used");
    await waitFor(() => expect(screen.getByTestId("verify-email-invalid")).toBeInTheDocument());

    const email = `resend-${crypto.randomUUID()}@example.com`;
    await user.type(screen.getByTestId("verify-email-address-input"), email);
    await user.click(screen.getByTestId("verify-email-resend-submit"));

    await waitFor(() => expect(screen.getByTestId("verify-email-resend-sent")).toBeInTheDocument());
    expect(api.POST).toHaveBeenLastCalledWith("/auth/resend-verification", {
      body: { email },
    });
    expect(
      screen.getByText("If an account with that email exists, a verification email has been sent."),
    ).toBeInTheDocument();
  });

  it("[AC-006] rejects an empty address before calling the API", async () => {
    const user = userEvent.setup();
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { detail: "This verification link is invalid, expired, or already used." },
      response: { ok: false, status: 400 },
    });

    renderAt("/verify-email?token=tok_used");
    await waitFor(() => expect(screen.getByTestId("verify-email-invalid")).toBeInTheDocument());
    vi.mocked(api.POST).mockClear();

    await user.click(screen.getByTestId("verify-email-resend-submit"));

    expect(screen.getByTestId("verify-email-field-error")).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-006] offers to request a new link when no token is in the address", async () => {
    renderAt("/verify-email");

    expect(screen.getByTestId("verify-email-no-token")).toBeInTheDocument();
    expect(screen.getByTestId("verify-email-resend-submit")).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-009] offers the resend-verification action when reached from the unverified sign-in message", async () => {
    // Sign In links here (no token in the URL) after a login attempt is told to verify first.
    renderAt("/verify-email");

    expect(screen.getByTestId("verify-email-no-token")).toBeInTheDocument();

    const user = userEvent.setup();
    const email = `pending-${crypto.randomUUID()}@example.com`;
    vi.mocked(api.POST).mockResolvedValue({
      data: {
        message: "If an account with that email exists, a verification email has been sent.",
      },
      error: undefined,
      response: { ok: true, status: 200 },
    });

    await user.type(screen.getByTestId("verify-email-address-input"), email);
    await user.click(screen.getByTestId("verify-email-resend-submit"));

    await waitFor(() => expect(screen.getByTestId("verify-email-resend-sent")).toBeInTheDocument());
    expect(api.POST).toHaveBeenCalledWith("/auth/resend-verification", {
      body: { email },
    });
    expect(
      screen.getByText("If an account with that email exists, a verification email has been sent."),
    ).toBeInTheDocument();
  });
});
