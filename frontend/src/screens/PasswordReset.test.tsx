import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { api } from "@/api/client";

import Screen from "./PasswordReset";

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

describe("PasswordReset screen", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
  });

  it("[AC-010] shows the identical generic message after requesting a reset for any address", async () => {
    const user = userEvent.setup();
    const message = "If an account with that email exists, a password reset email has been sent.";
    vi.mocked(api.POST).mockResolvedValue({
      data: { message },
      error: undefined,
      response: { ok: true, status: 200 },
    });

    renderAt("/password-reset");

    const email = `reset-${crypto.randomUUID()}@example.com`;
    await user.type(screen.getByTestId("password-reset-email-input"), email);
    await user.click(screen.getByTestId("password-reset-request-submit"));

    await waitFor(() =>
      expect(screen.getByTestId("password-reset-request-sent")).toBeInTheDocument(),
    );
    expect(api.POST).toHaveBeenCalledWith("/auth/password-reset/request", {
      body: { email },
    });
    expect(screen.getByTestId("password-reset-request-message")).toHaveTextContent(message);
  });

  it("[AC-010] rejects an empty address before calling the API", async () => {
    const user = userEvent.setup();
    renderAt("/password-reset");

    await user.click(screen.getByTestId("password-reset-request-submit"));

    expect(screen.getByTestId("password-reset-email-error")).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-011] updates the password and offers sign-in when the token is valid", async () => {
    const user = userEvent.setup();
    vi.mocked(api.POST).mockResolvedValue({
      data: {
        email: "someone@example.com",
        message: "Your password has been reset. You can now sign in with your new password.",
      },
      error: undefined,
      response: { ok: true, status: 200 },
    });

    renderAt("/password-reset?token=tok_valid");

    const strongPassword = `Str0ng!${crypto.randomUUID().slice(0, 8)}`;
    await user.type(screen.getByTestId("password-reset-new-password-input"), strongPassword);
    await user.type(screen.getByTestId("password-reset-confirm-password-input"), strongPassword);
    await user.click(screen.getByTestId("password-reset-confirm-submit"));

    await waitFor(() =>
      expect(screen.getByTestId("password-reset-confirm-success")).toBeInTheDocument(),
    );
    expect(api.POST).toHaveBeenCalledWith("/auth/password-reset/confirm", {
      body: { token: "tok_valid", password: strongPassword },
    });
    expect(screen.getByTestId("password-reset-confirm-sign-in")).toBeInTheDocument();
  });

  it("[AC-011] rejects mismatched passwords before calling the API", async () => {
    const user = userEvent.setup();
    renderAt("/password-reset?token=tok_valid");

    const strongPassword = `Str0ng!${crypto.randomUUID().slice(0, 8)}`;
    await user.type(screen.getByTestId("password-reset-new-password-input"), strongPassword);
    await user.type(screen.getByTestId("password-reset-confirm-password-input"), "different1A!");
    await user.click(screen.getByTestId("password-reset-confirm-submit"));

    expect(screen.getByTestId("password-reset-confirm-error")).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-012] refuses an expired or already-used token and offers a new reset link", async () => {
    const user = userEvent.setup();
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: {
        detail: "This password reset link is invalid, expired, or already used. Request a new one.",
      },
      response: { ok: false, status: 400 },
    });

    renderAt("/password-reset?token=tok_used");

    const strongPassword = `Str0ng!${crypto.randomUUID().slice(0, 8)}`;
    await user.type(screen.getByTestId("password-reset-new-password-input"), strongPassword);
    await user.type(screen.getByTestId("password-reset-confirm-password-input"), strongPassword);
    await user.click(screen.getByTestId("password-reset-confirm-submit"));

    await waitFor(() =>
      expect(screen.getByTestId("password-reset-confirm-invalid")).toBeInTheDocument(),
    );
    expect(
      screen.getByText(
        "This password reset link is invalid, expired, or already used. Request a new one.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("password-reset-confirm-success")).toBeNull();

    // Offered a fresh link, which brings back the request form (AC-012, NFR-004).
    await user.click(screen.getByTestId("password-reset-confirm-request-fresh"));
    expect(screen.getByTestId("password-reset-request-form")).toBeInTheDocument();
  });

  it("[AC-012] offers to request a link when the set-password panel is opened without a token", async () => {
    renderAt("/password-reset");

    await screen.findByTestId("password-reset-request-form");
    const user = userEvent.setup();
    await user.click(screen.getByTestId("password-reset-tab-set"));

    expect(screen.getByTestId("password-reset-confirm-no-token")).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });
});
