// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Input,
  Textarea,
  Label,
  Switch,
  Badge,
  Separator,
  Stat,
  Empty,
} = UI;

const REF_NOW = new Date("2026-12-02T10:20:00");

/* Colour roles. Brand roles carry the screen; ok/warn/danger exist only because
   status must never be carried by brand colour alone. */
const T = {
  bg: brand.backgroundColor,
  primary: brand.primaryColor,
  accent: brand.accentColor,
  dim: brand.neutralColor,
  text: "rgba(255,255,255,0.95)",
  soft: "rgba(255,255,255,0.74)",
  hair: "rgba(255,255,255,0.13)",
  hairSoft: "rgba(255,255,255,0.08)",
  glass: "rgba(255,255,255,0.065)",
  glassHi: "rgba(255,255,255,0.10)",
  ok: "#34d399",
  warn: "#fbbf24",
  danger: "#fb7185",
  r: brand.radius,
};

const INITIAL_NOTES = [
  {
    id: "n_7c41",
    title: "Ferry times — Hyannis to Nantucket",
    body: `Hy-Line fast ferry, 55 minutes each way.

Out: Fri 5 Dec, 09:15 — terminal check-in closes 08:45.
Back: Sun 7 Dec, 16:30. Last boat is 18:45 if the Sconset walk runs long.

Car stays in the Pleasant St lot, $18 a day, kiosk takes card.
Booking ref is on the fridge. 508-555-0142 to move a seat — free up to 24h before.
Take the dramamine, last time was rough past Brant Point.`,
    created_at: "2026-11-29T18:02:00",
    last_edited_at: "2026-12-02T09:14:00",
  },
  {
    id: "n_3b88",
    title: "Standup — Wed 2 Dec",
    body: `Me: CSV import retry is merged. Moving onto the duplicate-email check today.
Blocked on Tomas for the staging database password — he's rotating it, new one lands as <set-by-ops>.

Dana: search index rebuild ran overnight, 1.24M rows, zero errors.
Ravi: mobile layout is done except the editor toolbar.

Ask in the Thursday demo: do we show the phone layout or keep it to desktop?`,
    created_at: "2026-12-02T08:01:00",
    last_edited_at: "2026-12-02T08:06:00",
  },
  {
    id: "n_52de",
    title: "Sourdough log — batch 14",
    body: `70% hydration. 400g bread flour, 100g wholemeal, 350g water, 10g salt.

Levain fed 09:00, doubled by 13:40, kitchen sitting at 21°C.
Four sets of folds, 30 minutes apart. Shaped 17:15, straight into the fridge overnight.
Baked 250°C covered for 20 min, 230°C uncovered for 18.

Crumb is better than batch 13 — far less gummy in the middle.
Next time drop the water to 340g and give it one more fold.`,
    created_at: "2026-11-30T09:12:00",
    last_edited_at: "2026-12-01T21:40:00",
  },
  {
    id: "n_1a07",
    title: "44 Ashwood Rd — viewing notes",
    body: `Monday 11:00 with the agent, Priya Raman.

£1,450 a month, free from 15 Jan. Two bedrooms — second one is small, 3.1 x 2.4m.
Good: south-facing living room, boiler replaced 2025, bins round the back.
Bad: street has no resident permits, damp patch under the kitchen window.

Ask before offering: who pays to fix the window, and is the garden shared with the flat upstairs?`,
    created_at: "2026-11-30T11:30:00",
    last_edited_at: "2026-11-30T11:48:00",
  },
  {
    id: "n_8e55",
    title: "Books to read in 2027",
    body: `The Wager — David Grann (Ellen's copy, return it)
Piranesi — Susanna Clarke
A Fortunate Man — John Berger
The Dawn of Everything — finally finish part two
Train Dreams — Denis Johnson, short enough for the ferry

Skip: anything over 600 pages until the summer.`,
    created_at: "2026-11-28T15:50:00",
    last_edited_at: "2026-11-28T16:05:00",
  },
  {
    id: "n_0d19",
    title: "Mum’s birthday — 14 Dec",
    body: `Budget around £90 all in.

Ideas: the enamel casserole she keeps mentioning, a year of the garden magazine,
or the Hockney exhibition tickets — Sat 20 Dec still had afternoon slots.

Card from the pair of us. Order by the 8th or it won't arrive in time.`,
    created_at: "2026-11-26T20:18:00",
    last_edited_at: "2026-11-26T20:31:00",
  },
];

const SHARED_LINK = {
  id: "n_44b2",
  title: "Q4 handover",
  sender: "Priya Raman",
  senderEmail: "priya.raman@ashwood-lets.co.uk",
  receivedAt: "2026-12-01T14:22:00",
};

const CSS = `
.np-root { --np-focus: ${T.accent}; }
.np-root ::selection { background: ${T.accent}; color: ${T.bg}; }
.np-focus:focus-visible { outline: 2px solid var(--np-focus); outline-offset: 3px; }
.np-field:focus-visible { outline: 2px solid var(--np-focus); outline-offset: 6px; border-radius: 10px; }
.np-field::placeholder { color: rgba(159,180,208,0.55); }
.np-rise { animation: np-rise .32s cubic-bezier(.2,.7,.3,1) both; }
@keyframes np-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
@keyframes np-breathe { 0%,100% { opacity: .45; } 50% { opacity: 1; } }
@keyframes np-shimmer { from { background-position: -180% 0; } to { background-position: 180% 0; } }
.np-breathe { animation: np-breathe 1.1s ease-in-out infinite; }
.np-skel {
  background: linear-gradient(90deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.13) 50%, rgba(255,255,255,0.05) 100%);
  background-size: 200% 100%;
  animation: np-shimmer 1.4s linear infinite;
  border-radius: 8px;
}
.np-hover-lift { transition: background-color .18s ease, border-color .18s ease, transform .18s ease, box-shadow .18s ease; }
.np-hover-lift:hover { background-color: rgba(255,255,255,0.10); }
.np-press:active { transform: translateY(1px); }
@media (prefers-reduced-motion: reduce) {
  .np-root *, .np-root *::before, .np-root *::after {
    animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important;
  }
}
`;

function pad(n) {
  return n < 10 ? "0" + n : String(n);
}

function sameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatStamp(iso) {
  const d = new Date(iso);
  const time = pad(d.getHours()) + ":" + pad(d.getMinutes());
  const yest = new Date(REF_NOW.getTime() - 86400000);
  if (sameDay(d, REF_NOW)) return "Today at " + time;
  if (sameDay(d, yest)) return "Yesterday at " + time;
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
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
  const diff = (REF_NOW - d) / 86400000;
  if (diff < 7)
    return days[d.getDay()] + " " + d.getDate() + " " + months[d.getMonth()] + " at " + time;
  return d.getDate() + " " + months[d.getMonth()] + " " + d.getFullYear() + " at " + time;
}

function countWords(s) {
  const t = s.trim();
  return t ? t.split(/\s+/).length : 0;
}

export default function Screen() {
  const navigate = useNavigate();
  const [notes, setNotes] = React.useState(INITIAL_NOTES);
  const [activeId, setActiveId] = React.useState("n_7c41");
  const [view, setView] = React.useState("note"); // 'note' | 'denied'
  const [phase, setPhase] = React.useState("loading"); // 'loading' | 'ready'
  const [draftTitle, setDraftTitle] = React.useState("");
  const [draftBody, setDraftBody] = React.useState("");
  const [saveState, setSaveState] = React.useState("saved"); // saved | pending | saving | error
  const [syncOn, setSyncOn] = React.useState(true);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [deleted, setDeleted] = React.useState(null);

  const clockRef = React.useRef(0);
  const titleRef = React.useRef(null);
  const deleteBtnRef = React.useRef(null);
  const cancelBtnRef = React.useRef(null);
  const dialogRef = React.useRef(null);
  const focusNewRef = React.useRef(false);

  const ordered = React.useMemo(
    () => notes.slice().sort((a, b) => new Date(b.last_edited_at) - new Date(a.last_edited_at)),
    [notes],
  );
  const active = notes.find((n) => n.id === activeId) || null;
  const index = ordered.findIndex((n) => n.id === activeId);
  const newer = index > 0 ? ordered[index - 1] : null;
  const older = index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : null;

  function stamp() {
    clockRef.current += 1;
    return new Date(REF_NOW.getTime() + clockRef.current * 61000).toISOString();
  }

  /* Open / switch note: brief load, then hydrate the draft. */
  React.useEffect(() => {
    if (view !== "note" || !activeId) return;
    setPhase("loading");
    const t = setTimeout(() => {
      const n = notes.find((x) => x.id === activeId);
      if (n) {
        setDraftTitle(n.title);
        setDraftBody(n.body);
        setSaveState("saved");
        setPhase("ready");
      }
    }, 460);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, [activeId, view]);

  React.useEffect(() => {
    if (phase === "ready" && focusNewRef.current && titleRef.current) {
      titleRef.current.focus();
      focusNewRef.current = false;
    }
  }, [phase]);

  /* Debounce: typing pauses, then the save fires. No save button anywhere. */
  React.useEffect(() => {
    if (saveState !== "pending") return;
    const t = setTimeout(() => setSaveState("saving"), 850);
    return () => clearTimeout(t);
  }, [saveState, draftTitle, draftBody]);

  React.useEffect(() => {
    if (saveState !== "saving") return;
    const t = setTimeout(() => {
      if (!syncOn) {
        setSaveState("error");
        return;
      }
      setNotes((prev) =>
        prev.map((n) =>
          n.id === activeId
            ? { ...n, title: draftTitle, body: draftBody, last_edited_at: stamp() }
            : n,
        ),
      );
      setSaveState("saved");
    }, 620);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, [saveState]);

  /* Dialog: escape closes, focus moves in and comes back out. */
  React.useEffect(() => {
    if (!confirmOpen) return;
    if (cancelBtnRef.current) cancelBtnRef.current.focus();
    function onKey(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeConfirm();
      }
      if (e.key === "Tab" && dialogRef.current) {
        const f = dialogRef.current.querySelectorAll("button");
        if (!f.length) return;
        const first = f[0],
          last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmOpen]);

  function closeConfirm() {
    setConfirmOpen(false);
    if (deleteBtnRef.current) deleteBtnRef.current.focus();
  }

  function edit(which, value) {
    if (which === "title") setDraftTitle(value);
    else setDraftBody(value);
    setSaveState("pending");
    if (deleted) setDeleted(null);
  }

  function openNote(id) {
    setView("note");
    setActiveId(id);
  }

  function newNote() {
    const id = "n_" + Math.random().toString(36).slice(2, 6);
    const now = stamp();
    setNotes((prev) => [
      { id, title: "", body: "", created_at: now, last_edited_at: now },
      ...prev,
    ]);
    setDeleted(null);
    focusNewRef.current = true;
    setView("note");
    setActiveId(id);
  }

  function confirmDelete() {
    const gone = active;
    const rest = notes.filter((n) => n.id !== activeId);
    setNotes(rest);
    setConfirmOpen(false);
    setDeleted({ title: gone && gone.title ? gone.title : "Untitled note" });
    const next = rest
      .slice()
      .sort((a, b) => new Date(b.last_edited_at) - new Date(a.last_edited_at))[0];
    setActiveId(next ? next.id : null);
  }

  function retrySave() {
    setSyncOn(true);
    setSaveState("saving");
  }

  const words = countWords(draftBody);
  const chars = draftBody.length;

  const status = (() => {
    if (saveState === "error")
      return { label: "Not saved on the server", Icon: Icons.AlertCircle, color: T.danger };
    if (saveState === "saving")
      return { label: "Saving…", Icon: Icons.Clock, color: T.primary, pulse: true };
    if (saveState === "pending")
      return { label: "Unsaved changes", Icon: Icons.Edit, color: T.warn };
    return { label: "All changes saved", Icon: Icons.CheckCircle, color: T.ok };
  })();

  const cardStyle = {
    background: T.glass,
    border: "1px solid " + T.hair,
    borderRadius: T.r,
    backdropFilter: "blur(18px)",
    WebkitBackdropFilter: "blur(18px)",
  };
  const sideCardStyle = {
    background: "rgba(255,255,255,0.045)",
    border: "1px solid " + T.hairSoft,
    borderRadius: T.r,
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
  };
  const ghostBtn = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid " + T.hair,
    color: T.text,
    borderRadius: 999,
  };
  const primaryBtn = {
    background: "linear-gradient(90deg, " + T.primary + ", " + T.accent + ")",
    color: T.bg,
    border: "1px solid rgba(255,255,255,0.22)",
    borderRadius: 999,
    boxShadow: "0 0 44px -10px " + T.accent,
    fontWeight: 700,
  };

  return (
    <div
      className="np-root relative min-h-full"
      style={{ background: T.bg, color: T.text, fontFamily: brand.fontBody }}
    >
      <style>{CSS}</style>

      {/* ambient glow field */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-40 -left-24 h-[420px] w-[420px] rounded-full"
          style={{ background: T.primary, opacity: 0.14, filter: "blur(120px)" }}
        />
        <div
          className="absolute top-24 right-0 h-[380px] w-[380px] rounded-full"
          style={{ background: T.accent, opacity: 0.13, filter: "blur(130px)" }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
        {/* top bar */}
        <div className="flex flex-wrap items-center gap-3 justify-between mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              onClick={() => navigate("notes")}
              className="np-focus np-press np-hover-lift inline-flex items-center gap-2 px-4 py-2 text-sm"
              style={ghostBtn}
            >
              <Icons.ArrowLeft className="h-4 w-4" aria-hidden="true" />
              All notes
            </Button>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                disabled={!newer}
                onClick={() => newer && openNote(newer.id)}
                className="np-focus np-press np-hover-lift inline-flex items-center gap-1.5 px-3 py-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                style={ghostBtn}
                title={
                  newer
                    ? "Newer note: " + (newer.title || "Untitled note")
                    : "This is your newest note"
                }
              >
                <Icons.ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Newer</span>
                <span className="sm:hidden sr-only">Newer note</span>
              </Button>
              <Button
                type="button"
                disabled={!older}
                onClick={() => older && openNote(older.id)}
                className="np-focus np-press np-hover-lift inline-flex items-center gap-1.5 px-3 py-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                style={ghostBtn}
                title={
                  older
                    ? "Older note: " + (older.title || "Untitled note")
                    : "This is your oldest note"
                }
              >
                <span className="hidden sm:inline">Older</span>
                <span className="sm:hidden sr-only">Older note</span>
                <Icons.ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <Button
            type="button"
            onClick={newNote}
            className="np-focus np-press inline-flex items-center gap-2 px-5 py-2.5 text-sm"
            style={primaryBtn}
          >
            <Icons.Plus className="h-4 w-4" aria-hidden="true" />
            New note
          </Button>
        </div>

        {deleted && (
          <div
            className="np-rise mb-5 flex items-start gap-3 px-4 py-3"
            style={{
              background: "rgba(52,211,153,0.10)",
              border: "1px solid rgba(52,211,153,0.35)",
              borderRadius: T.r,
            }}
            role="status"
          >
            <Icons.CheckCircle
              className="h-5 w-5 mt-0.5 shrink-0"
              style={{ color: T.ok }}
              aria-hidden="true"
            />
            <p className="text-sm flex-1" style={{ color: T.text }}>
              Deleted “{deleted.title}”. It's gone from your list and can't be opened again.
            </p>
            <button
              type="button"
              onClick={() => setDeleted(null)}
              aria-label="Dismiss delete confirmation"
              className="np-focus rounded-full p-1"
              style={{ color: T.dim }}
            >
              <Icons.X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_304px] gap-6">
          {/* ——— main column ——— */}
          <div>
            {view === "denied" ? (
              <section className="np-rise relative" aria-labelledby="denied-h">
                <div className="p-6 sm:p-10 text-center sm:text-left" style={cardStyle}>
                  <span
                    className="inline-flex h-12 w-12 items-center justify-center rounded-full mb-5"
                    style={{
                      background: "rgba(251,113,133,0.14)",
                      border: "1px solid rgba(251,113,133,0.4)",
                    }}
                  >
                    <Icons.AlertCircle
                      className="h-6 w-6"
                      style={{ color: T.danger }}
                      aria-hidden="true"
                    />
                  </span>
                  <h2
                    id="denied-h"
                    className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3"
                    style={{ fontFamily: brand.fontHeading }}
                  >
                    This note isn't yours to open
                  </h2>
                  <p
                    className="text-[15px] leading-relaxed max-w-[62ch] mb-6"
                    style={{ color: T.soft }}
                  >
                    “{SHARED_LINK.title}” belongs to {SHARED_LINK.sender}'s account. Notes here stay
                    private to the person who wrote them — a link doesn't change that. Ask{" "}
                    {SHARED_LINK.sender.split(" ")[0]} to paste the text to you and keep your own
                    copy.
                  </p>
                  <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
                    <Button
                      type="button"
                      onClick={() => setView("note")}
                      className="np-focus np-press px-5 py-2.5 text-sm"
                      style={primaryBtn}
                    >
                      Back to my note
                    </Button>
                    <Button
                      type="button"
                      onClick={() => navigate("notes")}
                      className="np-focus np-press np-hover-lift px-5 py-2.5 text-sm"
                      style={ghostBtn}
                    >
                      All notes
                    </Button>
                  </div>
                </div>
              </section>
            ) : !active ? (
              <section className="np-rise" aria-label="No notes">
                <div className="px-6 py-12" style={cardStyle}>
                  <Empty
                    title="Nothing left to read"
                    description="You deleted your last note. Start a new one — it saves itself as you type, no button to press."
                    action={
                      <Button
                        type="button"
                        onClick={newNote}
                        className="np-focus np-press inline-flex items-center gap-2 px-5 py-2.5 text-sm"
                        style={primaryBtn}
                      >
                        <Icons.Plus className="h-4 w-4" aria-hidden="true" />
                        New note
                      </Button>
                    }
                  />
                </div>
              </section>
            ) : (
              <section className="relative" aria-label="Note editor">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-6 -bottom-8 top-10 rounded-[40px]"
                  style={{
                    background: "linear-gradient(120deg, " + T.primary + ", " + T.accent + ")",
                    opacity: 0.11,
                    filter: "blur(60px)",
                  }}
                />
                <article className="np-rise relative overflow-hidden" style={cardStyle}>
                  {/* signature: the pulse rail */}
                  <div
                    aria-hidden="true"
                    className={
                      "absolute left-0 top-0 h-full w-[3px] " +
                      (saveState === "saving" ? "np-breathe" : "")
                    }
                    style={{
                      background: "linear-gradient(180deg, " + T.primary + ", " + T.accent + ")",
                      boxShadow: "0 0 26px " + T.accent,
                    }}
                  />

                  {saveState === "error" && (
                    <div
                      className="np-rise flex flex-wrap items-center gap-3 px-5 sm:px-8 py-3.5"
                      style={{
                        background: "rgba(251,113,133,0.12)",
                        borderBottom: "1px solid rgba(251,113,133,0.3)",
                      }}
                      role="alert"
                    >
                      <Icons.AlertCircle
                        className="h-4 w-4 shrink-0"
                        style={{ color: T.danger }}
                        aria-hidden="true"
                      />
                      <p className="text-sm flex-1 min-w-[220px]" style={{ color: T.text }}>
                        Saving to your account is switched off, so this edit is only on this device.
                        Your text is still here — nothing was lost.
                      </p>
                      <Button
                        type="button"
                        onClick={retrySave}
                        className="np-focus np-press px-4 py-2 text-xs font-semibold"
                        style={{
                          background: T.danger,
                          color: T.bg,
                          borderRadius: 999,
                          border: "1px solid transparent",
                        }}
                      >
                        Turn saving on and save now
                      </Button>
                    </div>
                  )}

                  {phase === "loading" ? (
                    <div className="p-5 sm:p-8" aria-live="polite">
                      <p className="sr-only">Opening note…</p>
                      <div className="np-skel h-9 w-3/4 mb-5" />
                      <div className="np-skel h-3 w-56 mb-8" />
                      <div className="np-skel h-3 w-full mb-3" />
                      <div className="np-skel h-3 w-[92%] mb-3" />
                      <div className="np-skel h-3 w-[78%] mb-3" />
                      <div className="np-skel h-3 w-[86%] mb-3" />
                      <div className="np-skel h-3 w-[40%]" />
                    </div>
                  ) : (
                    <div className="p-5 sm:p-8">
                      <Label htmlFor="note-title" className="sr-only">
                        Note title
                      </Label>
                      <h1
                        className="text-[28px] sm:text-[34px] font-extrabold tracking-tight leading-tight"
                        style={{ fontFamily: brand.fontHeading }}
                      >
                        <span className="sr-only">{draftTitle || "Untitled note"}</span>
                        <Input
                          id="note-title"
                          ref={titleRef}
                          value={draftTitle}
                          onChange={(e) => edit("title", e.target.value)}
                          placeholder="Untitled note"
                          className="np-field"
                          style={{
                            width: "100%",
                            background: "transparent",
                            border: 0,
                            padding: 0,
                            boxShadow: "none",
                            outline: "none",
                            color: T.text,
                            fontFamily: brand.fontHeading,
                            fontSize: "inherit",
                            fontWeight: "inherit",
                            letterSpacing: "-0.015em",
                            lineHeight: 1.2,
                          }}
                        />
                      </h1>

                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                        <span
                          className="inline-flex items-center gap-1.5 text-[13px]"
                          style={{ color: T.dim, fontVariantNumeric: "tabular-nums" }}
                        >
                          <Icons.Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          Last edited {formatStamp(active.last_edited_at)}
                        </span>
                        <span aria-hidden="true" style={{ color: "rgba(255,255,255,0.2)" }}>
                          •
                        </span>
                        <span
                          className="text-[13px]"
                          style={{ color: T.dim, fontVariantNumeric: "tabular-nums" }}
                        >
                          {words} words
                        </span>
                        <span
                          className="ml-auto inline-flex items-center gap-2 px-3 py-1.5 text-[12px] font-semibold"
                          style={{
                            color: status.color,
                            background: "rgba(255,255,255,0.05)",
                            border: "1px solid " + T.hair,
                            borderRadius: 999,
                          }}
                          role="status"
                          aria-live="polite"
                        >
                          <status.Icon
                            className={"h-3.5 w-3.5 " + (status.pulse ? "np-breathe" : "")}
                            aria-hidden="true"
                          />
                          {status.label}
                        </span>
                      </div>

                      <div className="my-6" style={{ color: T.hairSoft }}>
                        <Separator className="opacity-60" />
                      </div>

                      <Label htmlFor="note-body" className="sr-only">
                        Note body, plain text
                      </Label>
                      <Textarea
                        id="note-body"
                        value={draftBody}
                        onChange={(e) => edit("body", e.target.value)}
                        placeholder="Start typing. Every pause saves it."
                        spellCheck="true"
                        className="np-field block"
                        style={{
                          width: "100%",
                          minHeight: 340,
                          background: "transparent",
                          border: 0,
                          padding: 0,
                          boxShadow: "none",
                          outline: "none",
                          resize: "vertical",
                          color: "rgba(255,255,255,0.88)",
                          fontFamily: brand.fontBody,
                          fontSize: 16,
                          lineHeight: 1.7,
                          maxWidth: "70ch",
                        }}
                      />

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                        <p
                          className="inline-flex items-center gap-2 text-[12px]"
                          style={{ color: T.dim }}
                        >
                          <Icons.FileText className="h-3.5 w-3.5" aria-hidden="true" />
                          Plain text only — no formatting, images or attachments.
                        </p>
                        <p
                          className="text-[12px]"
                          style={{ color: T.dim, fontVariantNumeric: "tabular-nums" }}
                        >
                          {chars} characters
                        </p>
                      </div>
                    </div>
                  )}
                </article>
              </section>
            )}
          </div>

          {/* ——— sidebar ——— */}
          <aside className="space-y-4">
            <Card style={sideCardStyle} className="overflow-hidden">
              <CardHeader className="px-5 pt-5 pb-2">
                <CardTitle
                  className="text-[13px] font-semibold uppercase"
                  style={{ color: T.dim, letterSpacing: "0.09em", fontFamily: brand.fontHeading }}
                >
                  This note
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <div
                  className="grid grid-cols-2 gap-3 mb-5"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  <Stat label="Words" value={active ? String(words) : "—"} />
                  <Stat label="Characters" value={active ? String(chars) : "—"} />
                </div>
                <dl
                  className="space-y-3 text-[13px]"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  <div className="flex justify-between gap-3">
                    <dt style={{ color: T.dim }}>Created</dt>
                    <dd className="text-right" style={{ color: T.soft }}>
                      {active ? formatStamp(active.created_at) : "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt style={{ color: T.dim }}>Last edited</dt>
                    <dd className="text-right" style={{ color: T.soft }}>
                      {active ? formatStamp(active.last_edited_at) : "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt style={{ color: T.dim }}>Note ID</dt>
                    <dd className="text-right" style={{ color: T.soft }}>
                      {active ? active.id : "—"}
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card style={sideCardStyle}>
              <CardContent className="p-5">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-sm font-semibold" style={{ color: T.text }}>
                    Save to my account
                  </span>
                  <Switch
                    checked={syncOn}
                    onChange={(v) => {
                      const next =
                        typeof v === "boolean" ? v : v && v.target ? !!v.target.checked : !syncOn;
                      setSyncOn(next);
                      if (next && saveState === "error") setSaveState("saving");
                      if (!next && saveState === "saved") setSaveState("saved");
                    }}
                  />
                </label>
                <p className="mt-2 text-[13px] leading-relaxed" style={{ color: T.dim }}>
                  {syncOn
                    ? "On. Edits go to your account, so the note reads the same on your phone."
                    : "Off. Edits stay on this device until you turn it back on."}
                </p>
              </CardContent>
            </Card>

            <Card style={sideCardStyle}>
              <CardHeader className="px-5 pt-5 pb-1">
                <CardTitle
                  className="text-[13px] font-semibold uppercase"
                  style={{ color: T.dim, letterSpacing: "0.09em", fontFamily: brand.fontHeading }}
                >
                  Sent to you
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-5 pt-2">
                <ul className="space-y-2">
                  <li>
                    <button
                      type="button"
                      onClick={() => setView("denied")}
                      className="np-focus np-hover-lift w-full text-left px-3 py-3"
                      style={{
                        background: "rgba(255,255,255,0.03)",
                        border: "1px solid " + T.hairSoft,
                        borderRadius: 12,
                      }}
                    >
                      <span className="flex items-center gap-2">
                        <span className="text-sm font-semibold truncate" style={{ color: T.text }}>
                          {SHARED_LINK.title}
                        </span>
                        <Badge
                          className="ml-auto shrink-0 px-2 py-0.5 text-[11px]"
                          style={{
                            background: "rgba(255,255,255,0.06)",
                            border: "1px solid " + T.hair,
                            color: T.dim,
                            borderRadius: 999,
                          }}
                        >
                          Link
                        </Badge>
                      </span>
                      <span className="mt-1 block text-[12px]" style={{ color: T.dim }}>
                        From {SHARED_LINK.sender} · {formatStamp(SHARED_LINK.receivedAt)}
                      </span>
                    </button>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card style={{ ...sideCardStyle, border: "1px solid rgba(251,113,133,0.26)" }}>
              <CardContent className="p-5">
                <h2
                  className="text-[13px] font-semibold uppercase mb-2"
                  style={{ color: T.dim, letterSpacing: "0.09em", fontFamily: brand.fontHeading }}
                >
                  Delete
                </h2>
                <p className="text-[13px] leading-relaxed mb-4" style={{ color: T.dim }}>
                  Deleting removes the note from your list for good. There's no trash to fish it
                  back out of.
                </p>
                <Button
                  type="button"
                  ref={deleteBtnRef}
                  disabled={!active || view === "denied"}
                  onClick={() => setConfirmOpen(true)}
                  className="np-focus np-press inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{
                    background: "rgba(251,113,133,0.12)",
                    border: "1px solid rgba(251,113,133,0.45)",
                    color: T.danger,
                    borderRadius: 999,
                  }}
                >
                  <Icons.Trash className="h-4 w-4" aria-hidden="true" />
                  Delete this note
                </Button>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>

      {confirmOpen && active && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
          style={{ background: "rgba(3,10,22,0.74)", backdropFilter: "blur(6px)" }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeConfirm();
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="del-title"
            aria-describedby="del-desc"
            className="np-rise w-full max-w-md p-6"
            style={{
              background: "rgba(12,28,54,0.96)",
              border: "1px solid " + T.hair,
              borderRadius: T.r,
              boxShadow: "0 40px 90px -20px rgba(0,0,0,0.75), 0 0 70px -30px " + T.accent,
            }}
          >
            <h2
              id="del-title"
              className="text-xl font-extrabold tracking-tight mb-2"
              style={{ fontFamily: brand.fontHeading }}
            >
              Delete “{active.title || "Untitled note"}”?
            </h2>
            <p id="del-desc" className="text-sm leading-relaxed mb-6" style={{ color: T.soft }}>
              {countWords(draftBody)} words, last edited {formatStamp(active.last_edited_at)}. Once
              it's gone you can't open it again.
            </p>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
              <Button
                type="button"
                ref={cancelBtnRef}
                onClick={closeConfirm}
                className="np-focus np-press np-hover-lift px-5 py-2.5 text-sm"
                style={ghostBtn}
              >
                Keep the note
              </Button>
              <Button
                type="button"
                onClick={confirmDelete}
                className="np-focus np-press inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold"
                style={{
                  background: T.danger,
                  color: T.bg,
                  border: "1px solid transparent",
                  borderRadius: 999,
                }}
              >
                <Icons.Trash className="h-4 w-4" aria-hidden="true" />
                Delete note
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
