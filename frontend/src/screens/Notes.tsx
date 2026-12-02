// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const { Button, Card, Input, Label, Badge, Avatar, Empty } = UI;

const { Search } = Icons;

const NOW = new Date("2026-12-02T16:42:00");

const OWNER_ID = "usr_8f2a41";
const OWNER_EMAIL = "susan.raya@quorq.ai";
const OWNER_NAME = "Susan Raya";

// One borrowed hue beyond the brand roles: the crimson the direction names,
// reserved strictly for destructive confirmation. Success = brand primary,
// waiting = brand accent.
const TONE = {
  danger: "rgb(255, 94, 122)",
  dangerSoft: "rgba(255, 94, 122, 0.14)",
  dangerLine: "rgba(255, 94, 122, 0.35)",
};

const SEED_NOTES = [
  {
    id: "note_9f31",
    owner_id: OWNER_ID,
    title: "Standup notes — Tue 2 Dec",
    body: "Blocked on the import job until Priya re-runs the migration. Told the team the search index rebuild lands Thursday. Action: ask Marcus for the staging credentials before Friday demo.",
    created_at: "2026-12-02T09:02:00",
    last_edited_at: "2026-12-02T16:31:00",
    pending: false,
  },
  {
    id: "note_7c10",
    owner_id: OWNER_ID,
    title: "Grocery run before the storm",
    body: "Oat milk, two tins of chopped tomatoes, rye flour, batteries (AA), dog food for Pepper, paracetamol. Skip the market on Wednesday — closing early.",
    created_at: "2026-12-02T13:50:00",
    last_edited_at: "2026-12-02T14:05:00",
    pending: false,
  },
  {
    id: "note_6b88",
    owner_id: OWNER_ID,
    title: "Quorq onboarding — questions for Marcus",
    body: "How long does an idle session stay alive? Who owns the password reset copy? Does the mobile browser build ship the same week as the desktop one? Ask about the sourdough club too.",
    created_at: "2026-12-02T09:40:00",
    last_edited_at: "2026-12-02T09:48:00",
    pending: true,
  },
  {
    id: "note_5a02",
    owner_id: OWNER_ID,
    title: "Flat 3B — landlord call log",
    body: "Mon 30 Nov, 18:10: reported the boiler pressure drop. Tue 1 Dec, 21:12: Dermot says the engineer comes Thursday between 8 and 12. Keep every reference number in here.",
    created_at: "2026-11-30T18:15:00",
    last_edited_at: "2026-12-01T21:12:00",
    pending: false,
  },
  {
    id: "note_4d77",
    owner_id: OWNER_ID,
    title: "Reading list, winter",
    body: "The Dawn of Everything — half way. Piranesi (reread). Something short by Jenny Offill. Library copy of Thinking in Systems is due 14 Dec, renew it or lose it.",
    created_at: "2026-11-18T20:00:00",
    last_edited_at: "2026-12-01T18:30:00",
    pending: false,
  },
  {
    id: "note_3e41",
    owner_id: OWNER_ID,
    title: "Mum's birthday — gift ideas",
    body: "Seed voucher for the allotment, the blue enamel kettle she kept pointing at, tickets for the Saturday matinee in March. Budget is about 120. Card posted by the 9th.",
    created_at: "2026-11-25T10:00:00",
    last_edited_at: "2026-11-30T11:05:00",
    pending: false,
  },
  {
    id: "note_2c19",
    owner_id: OWNER_ID,
    title: "Sourdough: 72% hydration attempt",
    body: "400g strong white, 100g wholemeal, 360g water, 95g starter, 10g salt. Four sets of folds, 30 min apart. Cold retard 14 hours. Crumb was open but the base caught — drop the stone a shelf.",
    created_at: "2026-11-28T07:40:00",
    last_edited_at: "2026-11-29T08:20:00",
    pending: false,
  },
  {
    id: "note_1b06",
    owner_id: OWNER_ID,
    title: "Interview prep — systems design",
    body: "Walk through read-heavy vs write-heavy first. Have a clean story about session expiry and token hashing. Draw the cache invalidation path slowly, out loud, and stop talking after.",
    created_at: "2026-11-24T19:00:00",
    last_edited_at: "2026-11-26T19:44:00",
    pending: false,
  },
  {
    id: "note_0a93",
    owner_id: OWNER_ID,
    title: "Passport renewal checklist",
    body: "Form filled online, payment reference kept in the email. Photo booth on Dunne Street does the digital code. Countersignature from Eleanor — ask before the 10th. Old passport posts back separately.",
    created_at: "2026-11-21T12:30:00",
    last_edited_at: "2026-11-21T13:02:00",
    pending: false,
  },
  {
    id: "note_0a12",
    owner_id: OWNER_ID,
    title: "Sprint retro: what to raise",
    body: "Two deploys slipped because nobody owned the release notes. Suggest a rota. Also: the search box on mobile loses focus when the keyboard opens — small, but everyone hits it.",
    created_at: "2026-11-17T09:50:00",
    last_edited_at: "2026-11-17T10:15:00",
    pending: false,
  },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function pad(n) {
  return n < 10 ? "0" + n : String(n);
}

function formatExact(iso) {
  const d = new Date(iso);
  const sameYear = d.getFullYear() === NOW.getFullYear();
  return (
    d.getDate() +
    " " +
    MONTHS[d.getMonth()] +
    (sameYear ? "" : " " + d.getFullYear()) +
    ", " +
    pad(d.getHours()) +
    ":" +
    pad(d.getMinutes())
  );
}

function timeAgo(iso) {
  const mins = Math.floor((NOW.getTime() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return mins + " min ago";
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return hrs === 1 ? "1 hour ago" : hrs + " hours ago";
  const days = Math.floor(hrs / 24);
  if (days === 1) return "yesterday";
  if (days < 30) return days + " days ago";
  const months = Math.floor(days / 30);
  return months === 1 ? "last month" : months + " months ago";
}

function snippet(body, q) {
  if (!body) return "";
  if (!q) return body.length > 165 ? body.slice(0, 165).trimEnd() + "…" : body;
  const i = body.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return body.length > 165 ? body.slice(0, 165).trimEnd() + "…" : body;
  const start = Math.max(0, i - 48);
  const end = Math.min(body.length, start + 170);
  return (start > 0 ? "…" : "") + body.slice(start, end).trim() + (end < body.length ? "…" : "");
}

export default function Screen() {
  const navigate = useNavigate();
  const [notes, setNotes] = React.useState(SEED_NOTES);
  const [query, setQuery] = React.useState("");
  const [phase, setPhase] = React.useState("loading"); // loading | ready
  const [sync, setSync] = React.useState("pending"); // pending | syncing | synced
  const [confirm, setConfirm] = React.useState(null); // note pending deletion
  const [dialogError, setDialogError] = React.useState("");
  const [deleting, setDeleting] = React.useState(false);
  const [toast, setToast] = React.useState(null);
  const [signingOut, setSigningOut] = React.useState(false);

  const searchRef = React.useRef(null);
  const triggerRef = React.useRef(null);
  const dialogRef = React.useRef(null);
  const cancelRef = React.useRef(null);

  // GET /notes
  React.useEffect(() => {
    const t = setTimeout(() => setPhase("ready"), 650);
    return () => clearTimeout(t);
  }, []);

  React.useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 7000);
    return () => clearTimeout(t);
  }, [toast]);

  React.useEffect(() => {
    if (confirm && cancelRef.current) cancelRef.current.focus();
  }, [confirm]);

  // "/" jumps to search, the way a notes app should on a keyboard.
  React.useEffect(() => {
    function onKey(e) {
      if (e.key !== "/" || confirm) return;
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      e.preventDefault();
      if (searchRef.current) searchRef.current.focus();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirm]);

  const ordered = React.useMemo(
    () => notes.slice().sort((a, b) => new Date(b.last_edited_at) - new Date(a.last_edited_at)),
    [notes],
  );

  const q = query.trim();
  const visible = React.useMemo(() => {
    if (!q) return ordered;
    const lq = q.toLowerCase();
    return ordered.filter(
      (n) =>
        (n.title || "").toLowerCase().includes(lq) || (n.body || "").toLowerCase().includes(lq),
    );
  }, [ordered, q]);

  const pendingCount = notes.filter((n) => n.pending).length;

  function highlight(text) {
    if (!q || !text) return text;
    const lower = text.toLowerCase();
    const lq = q.toLowerCase();
    const parts = [];
    let pos = 0;
    let k = 0;
    while (true) {
      const found = lower.indexOf(lq, pos);
      if (found === -1) {
        parts.push(text.slice(pos));
        break;
      }
      if (found > pos) parts.push(text.slice(pos, found));
      parts.push(
        <mark
          key={"m" + k++}
          style={{
            backgroundColor: "rgba(232, 121, 249, 0.26)",
            color: "inherit",
            borderRadius: "4px",
            padding: "0 2px",
          }}
        >
          {text.slice(found, found + q.length)}
        </mark>,
      );
      pos = found + q.length;
    }
    return parts;
  }

  // POST /notes
  function createNote() {
    const stamp = NOW.toISOString();
    const fresh = {
      id: "note_" + Math.random().toString(36).slice(2, 6),
      owner_id: OWNER_ID,
      title: "",
      body: "",
      created_at: stamp,
      last_edited_at: stamp,
      pending: false,
      isNew: true,
    };
    setQuery("");
    setNotes((prev) => [fresh, ...prev]);
    setToast({
      kind: "success",
      text: "Blank note added to the top of your list.",
      actionLabel: "Open it",
      onAction: () => navigate("note-detail"),
    });
  }

  function runSync() {
    setSync("syncing");
    const t = setTimeout(() => {
      setNotes((prev) => prev.map((n) => (n.pending ? { ...n, pending: false } : n)));
      setSync("synced");
      setDialogError("");
    }, 1100);
    return () => clearTimeout(t);
  }

  function askDelete(note, el) {
    triggerRef.current = el;
    setDialogError("");
    setConfirm(note);
  }

  function closeDialog() {
    setConfirm(null);
    setDialogError("");
    setDeleting(false);
    if (triggerRef.current && triggerRef.current.focus) triggerRef.current.focus();
  }

  // DELETE /notes/{id}
  function confirmDelete() {
    if (!confirm) return;
    if (confirm.pending && sync !== "synced") {
      setDialogError(
        "This note has not reached the server yet, so there is nothing there to delete. Sync it first, then delete.",
      );
      return;
    }
    setDeleting(true);
    setTimeout(() => {
      const removed = confirm;
      setNotes((prev) => prev.filter((n) => n.id !== removed.id));
      setDeleting(false);
      setConfirm(null);
      if (triggerRef.current && triggerRef.current.focus) triggerRef.current.focus();
      setToast({
        kind: "deleted",
        text: "Deleted “" + (removed.title || "Untitled note") + "”.",
        actionLabel: "Undo",
        onAction: () => {
          setNotes((prev) => [
            { ...removed, isNew: true },
            ...prev.filter((n) => n.id !== removed.id),
          ]);
          setToast({ kind: "success", text: "Note restored to your list." });
        },
      });
    }, 500);
  }

  function trapTab(e) {
    if (e.key === "Escape") {
      e.stopPropagation();
      closeDialog();
      return;
    }
    if (e.key !== "Tab" || !dialogRef.current) return;
    const nodes = dialogRef.current.querySelectorAll("button, [href], input, textarea, select");
    const list = Array.prototype.filter.call(nodes, (n) => !n.disabled);
    if (!list.length) return;
    const first = list[0];
    const last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  // POST /auth/logout
  function signOut() {
    setSigningOut(true);
    setTimeout(() => navigate("sign-in"), 750);
  }

  const glass = {
    backgroundColor: "rgba(255,255,255,0.055)",
    border: "1px solid rgba(255,255,255,0.13)",
    borderRadius: brand.radius,
  };

  const cssVars = {
    "--np-primary": brand.primaryColor,
    "--np-accent": brand.accentColor,
    "--np-neutral": brand.neutralColor,
    "--np-bg": brand.backgroundColor,
    "--np-hairline": "rgba(255,255,255,0.13)",
    fontFamily: brand.fontBody,
    color: "#f2f7ff",
  };

  const syncChip = {
    pending: {
      label: pendingCount + " change waiting to sync",
      color: brand.accentColor,
      icon: <Icons.AlertCircle className="h-4 w-4" aria-hidden="true" />,
    },
    syncing: {
      label: "Syncing your notes…",
      color: brand.primaryColor,
      icon: <Icons.Clock className="h-4 w-4 np-spin" aria-hidden="true" />,
    },
    synced: {
      label: "All notes saved",
      color: brand.primaryColor,
      icon: <Icons.CheckCircle className="h-4 w-4" aria-hidden="true" />,
    },
  }[sync];

  return (
    <div className="np-root relative min-h-full px-4 pb-32 pt-6 sm:px-6 lg:px-8" style={cssVars}>
      <style>{`
        .np-root .np-focus:focus-visible { outline: 2px solid var(--np-primary); outline-offset: 3px; border-radius: 10px; }
        .np-root .np-focus-accent:focus-visible { outline: 2px solid var(--np-accent); outline-offset: 3px; border-radius: 10px; }
        .np-root .np-input::placeholder { color: var(--np-neutral); opacity: .7; }
        @keyframes npRise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
        @keyframes npGlow { 0%,100% { opacity: .5; } 50% { opacity: 1; } }
        @keyframes npSpin { to { transform: rotate(360deg); } }
        @keyframes npShimmer { 0% { background-position: -420px 0; } 100% { background-position: 420px 0; } }
        .np-root .np-rise { animation: npRise .38s cubic-bezier(.22,1,.36,1) both; }
        .np-root .np-pulse { animation: npGlow 2.8s ease-in-out infinite; }
        .np-root .np-spin { animation: npSpin 1.1s linear infinite; }
        .np-root .np-skel {
          background-image: linear-gradient(90deg, rgba(255,255,255,.05) 0px, rgba(255,255,255,.12) 180px, rgba(255,255,255,.05) 360px);
          background-size: 840px 100%;
          animation: npShimmer 1.5s linear infinite;
        }
        .np-root .np-card { transition: transform .22s ease, border-color .22s ease, background-color .22s ease, box-shadow .22s ease; }
        .np-root .np-card:hover { transform: translateY(-2px); border-color: rgba(255,255,255,.26); background-color: rgba(255,255,255,.085); box-shadow: 0 30px 60px -30px rgba(34,211,238,.5); }
        .np-root .np-card:focus-within { border-color: rgba(34,211,238,.5); }
        .np-root .np-ghost { transition: background-color .18s ease, color .18s ease, border-color .18s ease; }
        @media (prefers-reduced-motion: reduce) {
          .np-root *, .np-root *::before, .np-root *::after { animation: none !important; transition: none !important; }
          .np-root .np-card:hover { transform: none; }
        }
      `}</style>

      {/* wide, soft glow behind the header — the only decoration on the canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 opacity-70"
        style={{
          background:
            "radial-gradient(60% 120% at 18% 0%, rgba(34,211,238,.22) 0%, rgba(6,20,43,0) 70%), radial-gradient(45% 110% at 82% 0%, rgba(232,121,249,.2) 0%, rgba(6,20,43,0) 72%)",
          filter: "blur(8px)",
        }}
      />

      <div className="relative mx-auto w-full max-w-5xl">
        {/* ── Header ───────────────────────────────────────── */}
        <header className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1
              className="text-[34px] font-extrabold leading-[1.1] tracking-tight sm:text-[40px]"
              style={{ fontFamily: brand.fontHeading }}
            >
              My Notes
            </h1>
            <p
              className="mt-2 max-w-[62ch] text-sm leading-relaxed"
              style={{ color: brand.neutralColor }}
            >
              Everything you have written, newest first. Private to{" "}
              <span style={{ color: "#f2f7ff" }}>{OWNER_EMAIL}</span> — nobody else can open these.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold"
              style={{
                borderRadius: "999px",
                backgroundColor: "rgba(255,255,255,0.055)",
                border: "1px solid rgba(255,255,255,0.13)",
                color: syncChip.color,
              }}
            >
              <span className={sync === "pending" ? "np-pulse inline-flex" : "inline-flex"}>
                {syncChip.icon}
              </span>
              <span aria-live="polite">{syncChip.label}</span>
            </span>

            {sync === "pending" ? (
              <Button
                type="button"
                onClick={runSync}
                className="np-focus np-ghost h-11 px-4 text-sm font-semibold"
                style={{
                  borderRadius: brand.radius,
                  backgroundColor: "transparent",
                  border: "1px solid rgba(232,121,249,0.4)",
                  color: brand.accentColor,
                }}
              >
                Sync now
              </Button>
            ) : null}

            <div
              className="flex items-center gap-3 py-1.5 pl-1.5 pr-1.5"
              style={{ ...glass, borderRadius: "999px" }}
            >
              <Avatar name={OWNER_NAME} className="h-9 w-9" />
              <span
                className="hidden text-xs font-medium md:inline"
                style={{ color: brand.neutralColor }}
              >
                {OWNER_EMAIL}
              </span>
              <Button
                type="button"
                onClick={signOut}
                disabled={signingOut}
                className="np-focus np-ghost h-11 px-4 text-sm font-semibold disabled:opacity-70"
                style={{
                  borderRadius: "999px",
                  backgroundColor: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  color: "#f2f7ff",
                }}
              >
                {signingOut ? "Signing out…" : "Sign out"}
              </Button>
            </div>
          </div>
        </header>

        {/* ── Search + primary action ──────────────────────── */}
        <section className="mt-9" aria-labelledby="find-heading">
          <h2 id="find-heading" className="sr-only">
            Find and create notes
          </h2>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Label
                htmlFor="note-search"
                className="mb-2 block text-[11px] font-bold uppercase tracking-[0.14em]"
                style={{ color: brand.neutralColor }}
              >
                Search your notes
              </Label>
              <div className="relative">
                <Icons.Search
                  className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2"
                  style={{ color: brand.neutralColor }}
                  aria-hidden="true"
                />
                <Input
                  id="note-search"
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape" && query) {
                      e.preventDefault();
                      setQuery("");
                    }
                  }}
                  placeholder="Try “sourdough”, “landlord”, “Marcus”…"
                  className="np-input np-focus h-14 w-full border-0 pl-12 pr-12 text-base"
                  style={{
                    ...glass,
                    color: "#f2f7ff",
                    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
                  }}
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      if (searchRef.current) searchRef.current.focus();
                    }}
                    aria-label="Clear search"
                    className="np-focus np-ghost absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center"
                    style={{ borderRadius: "999px", color: brand.neutralColor }}
                  >
                    <Icons.X className="h-5 w-5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>

            <Button
              type="button"
              onClick={createNote}
              className="np-focus-accent h-14 w-full px-7 text-base font-bold sm:w-auto"
              style={{
                borderRadius: brand.radius,
                backgroundImage:
                  "linear-gradient(103deg, " +
                  brand.primaryColor +
                  " 0%, " +
                  brand.accentColor +
                  " 100%)",
                color: brand.backgroundColor,
                border: "none",
                boxShadow: "0 22px 48px -18px rgba(232,121,249,0.6)",
              }}
            >
              <Icons.Plus className="mr-2 inline h-5 w-5" aria-hidden="true" />
              New note
            </Button>
          </div>

          <p className="mt-3 text-xs" style={{ color: brand.neutralColor }} aria-live="polite">
            {phase === "loading" ? (
              "Loading your notes…"
            ) : q ? (
              <span style={{ fontVariantNumeric: "tabular-nums" }}>
                {visible.length} of {notes.length} notes match “{q}” — titles and bodies are both
                searched.
              </span>
            ) : (
              <span style={{ fontVariantNumeric: "tabular-nums" }}>
                {notes.length} notes · newest first · the brighter the spine, the more recent the
                edit · press{" "}
                <kbd
                  className="px-1.5 py-0.5"
                  style={{
                    borderRadius: "6px",
                    border: "1px solid rgba(255,255,255,0.16)",
                    backgroundColor: "rgba(255,255,255,0.06)",
                  }}
                >
                  /
                </kbd>{" "}
                to search
              </span>
            )}
          </p>
        </section>

        {/* ── The list ─────────────────────────────────────── */}
        <section className="mt-6" aria-labelledby="list-heading">
          <h2 id="list-heading" className="sr-only">
            Your notes
          </h2>

          {phase === "loading" ? (
            <ul className="space-y-3">
              {[0, 1, 2, 3].map((i) => (
                <li key={i} className="p-6" style={glass}>
                  <div className="np-skel h-5 w-1/3" style={{ borderRadius: "6px" }} />
                  <div className="np-skel mt-4 h-3 w-5/6" style={{ borderRadius: "6px" }} />
                  <div className="np-skel mt-2 h-3 w-2/3" style={{ borderRadius: "6px" }} />
                </li>
              ))}
            </ul>
          ) : notes.length === 0 ? (
            <div className="np-rise px-6 py-10" style={glass}>
              <Empty
                title="Nothing written down yet"
                description="This is where every note you write will live — one list, newest at the top. Start with a shopping list, a half-formed idea, anything."
                action={
                  <Button
                    type="button"
                    onClick={createNote}
                    className="np-focus-accent h-12 px-6 text-sm font-bold"
                    style={{
                      borderRadius: brand.radius,
                      backgroundImage:
                        "linear-gradient(103deg, " +
                        brand.primaryColor +
                        " 0%, " +
                        brand.accentColor +
                        " 100%)",
                      color: brand.backgroundColor,
                      border: "none",
                    }}
                  >
                    Write your first note
                  </Button>
                }
              />
            </div>
          ) : visible.length === 0 ? (
            <div className="np-rise px-6 py-10" style={glass}>
              <Empty
                title={"No notes match “" + q + "”"}
                description={
                  "Search looks inside every title and body you have written. Try a shorter word, or clear the search to see all " +
                  notes.length +
                  " notes again."
                }
                action={
                  <Button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      if (searchRef.current) searchRef.current.focus();
                    }}
                    className="np-focus h-12 px-6 text-sm font-semibold"
                    style={{
                      borderRadius: brand.radius,
                      backgroundColor: "rgba(255,255,255,0.08)",
                      border: "1px solid rgba(255,255,255,0.16)",
                      color: "#f2f7ff",
                    }}
                  >
                    Clear search
                  </Button>
                }
              />
            </div>
          ) : (
            <ul className="space-y-3">
              {visible.map((note, idx) => {
                const strength = q ? 0.85 : Math.max(0.2, 1 - idx * 0.085);
                const untitled = !note.title;
                return (
                  <li
                    key={note.id}
                    className={
                      note.isNew
                        ? "np-rise np-card relative overflow-hidden"
                        : "np-card relative overflow-hidden"
                    }
                    style={glass}
                  >
                    {/* signature: the recency spine */}
                    <span
                      aria-hidden="true"
                      className={
                        idx === 0 && !q
                          ? "np-pulse absolute inset-y-0 left-0 w-[3px]"
                          : "absolute inset-y-0 left-0 w-[3px]"
                      }
                      style={{
                        backgroundImage:
                          "linear-gradient(180deg, " +
                          brand.primaryColor +
                          " 0%, " +
                          brand.accentColor +
                          " 100%)",
                        opacity: strength,
                        boxShadow: idx === 0 && !q ? "0 0 26px 2px rgba(34,211,238,0.55)" : "none",
                      }}
                    />

                    <div className="flex items-stretch gap-2 pl-[3px]">
                      <button
                        type="button"
                        onClick={() => navigate("note-detail")}
                        className="np-focus group flex-1 px-5 py-5 text-left sm:px-6"
                        style={{ borderRadius: brand.radius }}
                      >
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
                          <h3
                            className="text-[18px] font-bold leading-snug"
                            style={{
                              fontFamily: brand.fontHeading,
                              color: untitled ? brand.neutralColor : "#f2f7ff",
                              fontStyle: untitled ? "italic" : "normal",
                            }}
                          >
                            {untitled ? "Untitled note" : highlight(note.title)}
                          </h3>
                          {note.pending ? (
                            <Badge
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold"
                              style={{
                                borderRadius: "999px",
                                backgroundColor: "rgba(232,121,249,0.16)",
                                border: "1px solid rgba(232,121,249,0.4)",
                                color: brand.accentColor,
                              }}
                            >
                              <Icons.AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              Not synced
                            </Badge>
                          ) : null}
                        </span>

                        <p
                          className="mt-2 max-w-[72ch] text-sm leading-relaxed"
                          style={{
                            color: note.body ? brand.neutralColor : "rgba(159,180,208,0.65)",
                          }}
                        >
                          {note.body
                            ? highlight(snippet(note.body, q))
                            : "Empty so far — open it and start typing."}
                        </p>

                        <span
                          className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs"
                          style={{ color: brand.neutralColor, fontVariantNumeric: "tabular-nums" }}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Icons.Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            Edited {timeAgo(note.last_edited_at)}
                          </span>
                          <span aria-hidden="true" style={{ opacity: 0.4 }}>
                            ·
                          </span>
                          <span>{formatExact(note.last_edited_at)}</span>
                          <span
                            className="ml-auto hidden items-center gap-1 font-semibold sm:inline-flex"
                            style={{ color: brand.primaryColor }}
                          >
                            Open
                            <Icons.ChevronRight className="h-4 w-4" aria-hidden="true" />
                          </span>
                        </span>
                      </button>

                      <div className="flex items-start py-5 pr-4">
                        <button
                          type="button"
                          onClick={(e) => askDelete(note, e.currentTarget)}
                          aria-label={"Delete note: " + (note.title || "Untitled note")}
                          className="np-focus np-ghost flex h-11 w-11 items-center justify-center"
                          style={{
                            borderRadius: "999px",
                            border: "1px solid rgba(255,255,255,0.1)",
                            color: brand.neutralColor,
                            backgroundColor: "rgba(255,255,255,0.03)",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.color = TONE.danger;
                            e.currentTarget.style.borderColor = TONE.dangerLine;
                            e.currentTarget.style.backgroundColor = TONE.dangerSoft;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.color = brand.neutralColor;
                            e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
                            e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.03)";
                          }}
                        >
                          <Icons.Trash className="h-4.5 w-4.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* ── Delete confirmation ──────────────────────────── */}
      {confirm ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
          style={{ backgroundColor: "rgba(3,10,22,0.72)", backdropFilter: "blur(6px)" }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeDialog();
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            aria-describedby="delete-desc"
            onKeyDown={trapTab}
            className="np-rise w-full max-w-md p-6"
            style={{
              borderRadius: brand.radius,
              backgroundColor: "rgba(10,24,48,0.96)",
              border: "1px solid rgba(255,255,255,0.15)",
              boxShadow: "0 50px 90px -30px rgba(0,0,0,0.75)",
            }}
          >
            <h2
              id="delete-title"
              className="text-xl font-bold"
              style={{ fontFamily: brand.fontHeading, color: "#f2f7ff" }}
            >
              Delete “{confirm.title || "Untitled note"}”?
            </h2>
            <p
              id="delete-desc"
              className="mt-3 text-sm leading-relaxed"
              style={{ color: brand.neutralColor }}
            >
              The note and its text go for good — there is no copy anywhere else. It was last edited{" "}
              <span style={{ color: "#f2f7ff", fontVariantNumeric: "tabular-nums" }}>
                {formatExact(confirm.last_edited_at)}
              </span>
              .
            </p>

            {dialogError ? (
              <div
                className="np-rise mt-4 flex gap-3 p-4"
                style={{
                  borderRadius: "12px",
                  backgroundColor: TONE.dangerSoft,
                  border: "1px solid " + TONE.dangerLine,
                }}
              >
                <Icons.AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0"
                  style={{ color: TONE.danger }}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold" style={{ color: TONE.danger }}>
                    Could not delete yet
                  </p>
                  <p className="mt-1 text-sm leading-relaxed" style={{ color: brand.neutralColor }}>
                    {dialogError}
                  </p>
                  <Button
                    type="button"
                    onClick={runSync}
                    disabled={sync === "syncing"}
                    className="np-focus np-ghost mt-3 h-11 px-4 text-sm font-semibold disabled:opacity-60"
                    style={{
                      borderRadius: "12px",
                      backgroundColor: "rgba(255,255,255,0.08)",
                      border: "1px solid rgba(255,255,255,0.16)",
                      color: "#f2f7ff",
                    }}
                  >
                    {sync === "syncing" ? "Syncing…" : "Sync this note now"}
                  </Button>
                </div>
              </div>
            ) : null}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                type="button"
                ref={cancelRef}
                onClick={closeDialog}
                className="np-focus np-ghost h-12 px-5 text-sm font-semibold"
                style={{
                  borderRadius: brand.radius,
                  backgroundColor: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.16)",
                  color: "#f2f7ff",
                }}
              >
                Keep the note
              </Button>
              <Button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="np-focus h-12 px-5 text-sm font-bold disabled:opacity-70"
                style={{
                  borderRadius: brand.radius,
                  backgroundColor: TONE.danger,
                  border: "1px solid " + TONE.danger,
                  color: brand.backgroundColor,
                }}
              >
                <Icons.Trash className="mr-2 inline h-4 w-4" aria-hidden="true" />
                {deleting ? "Deleting…" : "Delete note"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {/* ── Toast ────────────────────────────────────────── */}
      {toast ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4">
          <div
            role="status"
            className="np-rise pointer-events-auto flex w-full max-w-md items-center gap-3 px-4 py-3"
            style={{
              borderRadius: brand.radius,
              backgroundColor: "rgba(10,24,48,0.96)",
              border: "1px solid rgba(255,255,255,0.16)",
              boxShadow: "0 30px 70px -28px rgba(0,0,0,0.8)",
            }}
          >
            {toast.kind === "deleted" ? (
              <Icons.Trash
                className="h-5 w-5 shrink-0"
                style={{ color: brand.neutralColor }}
                aria-hidden="true"
              />
            ) : (
              <Icons.CheckCircle
                className="h-5 w-5 shrink-0"
                style={{ color: brand.primaryColor }}
                aria-hidden="true"
              />
            )}
            <p className="flex-1 text-sm" style={{ color: "#f2f7ff" }}>
              {toast.text}
            </p>
            {toast.actionLabel ? (
              <Button
                type="button"
                onClick={() => {
                  const run = toast.onAction;
                  setToast(null);
                  if (run) run();
                }}
                className="np-focus-accent h-11 px-4 text-sm font-bold"
                style={{
                  borderRadius: "12px",
                  backgroundColor: "transparent",
                  border: "1px solid rgba(232,121,249,0.4)",
                  color: brand.accentColor,
                }}
              >
                {toast.actionLabel}
              </Button>
            ) : null}
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss message"
              className="np-focus np-ghost flex h-11 w-11 items-center justify-center"
              style={{ borderRadius: "999px", color: brand.neutralColor }}
            >
              <Icons.X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
