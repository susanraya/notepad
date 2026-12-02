import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { api } from "@/api/client";
import { getSessionToken } from "@/lib/api";

import Screen from "./SignIn";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn() },
}));

const navigateMock = vi.fn();
vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateMock,
}));

async function fillAndSubmit(
  user: ReturnType<typeof userEvent.setup>,
  email: string,
  password: string,
) {
  await user.type(screen.getByTestId("sign-in-email-input"), email);
  await user.type(screen.getByTestId("sign-in-password-input"), password);
  await user.click(screen.getByTestId("sign-in-submit"));
}

describe("SignIn screen", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    navigateMock.mockReset();
    window.localStorage.clear();
  });

  it("[AC-007] signs in and goes to the notes list on success", async () => {
    const user = userEvent.setup();
    const email = `member-${crypto.randomUUID()}@example.com`;
    const token = crypto.randomUUID();
    vi.mocked(api.POST).mockResolvedValue({
      data: { token },
      error: undefined,
      response: { ok: true, status: 200 },
    });

    render(<Screen />);
    await fillAndSubmit(user, email, "Str0ng!Passw0rd");

    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("notes"));
    expect(api.POST).toHaveBeenCalledWith("/auth/login", {
      body: { email, password: "Str0ng!Passw0rd" },
    });
    expect(getSessionToken()).toBe(token);
  });

  it("[AC-008] shows a generic failure message that does not reveal which field was wrong", async () => {
    const user = userEvent.setup();
    const email = `wrong-${crypto.randomUUID()}@example.com`;
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { detail: "The email or password is incorrect." },
      response: { ok: false, status: 401 },
    });

    render(<Screen />);
    await fillAndSubmit(user, email, "whatever-password");

    await waitFor(() => expect(screen.getByTestId("sign-in-error")).toBeInTheDocument());
    expect(screen.getByText("The email or password is incorrect.")).toBeInTheDocument();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it("[AC-009] tells an unverified user to verify first and offers to resend the email", async () => {
    const user = userEvent.setup();
    const email = `unverified-${crypto.randomUUID()}@example.com`;
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: {
        detail: "Verify your email before signing in. You can request a new verification email.",
      },
      response: { ok: false, status: 403 },
    });

    render(<Screen />);
    await fillAndSubmit(user, email, "Str0ng!Passw0rd");

    await waitFor(() => expect(screen.getByTestId("sign-in-unverified")).toBeInTheDocument());
    expect(
      screen.getByText(
        "Verify your email before signing in. You can request a new verification email.",
      ),
    ).toBeInTheDocument();
    const resendButton = screen.getByTestId("sign-in-resend-verification");
    expect(resendButton).toBeInTheDocument();

    await user.click(resendButton);
    expect(navigateMock).toHaveBeenCalledWith("verify-email");
  });
});
