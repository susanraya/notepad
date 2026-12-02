import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { api } from "@/api/client";

import Screen from "./Register";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn() },
}));

vi.mock("@/lib/navigate", () => ({
  useNavigate: () => vi.fn(),
}));

const STRONG_PASSWORD = "Str0ng!Passw0rd";

async function fillAndSubmit(
  user: ReturnType<typeof userEvent.setup>,
  email: string,
  password: string,
) {
  await user.type(screen.getByTestId("register-email-input"), email);
  await user.type(screen.getByTestId("register-password-input"), password);
  await user.type(screen.getByTestId("register-confirm-input"), password);
  await user.click(screen.getByTestId("register-submit"));
}

describe("Register screen", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
  });

  it("[AC-001] creates the account and prompts for email verification on success", async () => {
    const user = userEvent.setup();
    const email = `new-${crypto.randomUUID()}@example.com`;
    vi.mocked(api.POST).mockResolvedValue({
      data: { id: crypto.randomUUID(), email, message: "Account created." },
      error: undefined,
      response: { ok: true, status: 201 },
    });

    render(<Screen />);
    await fillAndSubmit(user, email, STRONG_PASSWORD);

    await waitFor(() => expect(screen.getByTestId("register-success")).toBeInTheDocument());
    expect(api.POST).toHaveBeenCalledWith("/auth/register", {
      body: { email, password: STRONG_PASSWORD },
    });
    expect(screen.getByText(new RegExp(email))).toBeInTheDocument();
  });

  it("[AC-002] shows the taken-email message when the email is already registered", async () => {
    const user = userEvent.setup();
    const email = `taken-${crypto.randomUUID()}@example.com`;
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { detail: "An account with this email already exists." },
      response: { ok: false, status: 409 },
    });

    render(<Screen />);
    await fillAndSubmit(user, email, STRONG_PASSWORD);

    await waitFor(() =>
      expect(screen.getByTestId("register-email-taken-error")).toBeInTheDocument(),
    );
    expect(screen.getByText("We can't create an account with that email")).toBeInTheDocument();
    expect(screen.queryByTestId("register-success")).toBeNull();
  });

  it("[AC-003] shows the password-requirement message when the backend rejects a weak password", async () => {
    const user = userEvent.setup();
    const email = `weak-${crypto.randomUUID()}@example.com`;
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: {
        detail:
          "Password must be at least 10 characters and include an uppercase letter, a lowercase letter, a number and a symbol.",
      },
      response: { ok: false, status: 422 },
    });

    render(<Screen />);
    await fillAndSubmit(user, email, STRONG_PASSWORD);

    await waitFor(() => expect(screen.getByTestId("register-password-error")).toBeInTheDocument());
    expect(
      screen.getByText(
        "Password must be at least 10 characters and include an uppercase letter, a lowercase letter, a number and a symbol.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("register-success")).toBeNull();
  });

  it("[AC-003] rejects a password that does not meet requirements before calling the API", async () => {
    const user = userEvent.setup();
    const email = `local-${crypto.randomUUID()}@example.com`;

    render(<Screen />);
    await fillAndSubmit(user, email, "short");

    expect(screen.getByTestId("register-password-error")).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });
});
