"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { clinicContact } from "@/content/clinic-contact";
import type { PublicEngagementData } from "@/lib/engagement/social-feed";
import { startHref, tokenFromHash } from "@/lib/registration/device-mode";
import { forgetReceipt, recallReceipt } from "@/lib/registration/receipt-memory";
import { OP_SESSION_LABEL, formatDateIN, registrationDateIST, type OpSession } from "@/lib/registration/rules";
import { formatDateFromISO, formatTimeIST } from "@/lib/registration/waiting";
import { ClinicHeader } from "./clinic-header";
import { EngagementSections } from "./engagement-sections";
import { Heartbeat } from "./heartbeat";
import s from "./thank-you.module.css";

const KIOSK_SECONDS = 45;

type LookupState = "idle" | "resolved" | "unavailable" | "missing";

interface ConfirmationDetails {
  checkedInAt?: string;
  clinicDate?: string;
  session?: OpSession;
}

const subscribeHash = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
};
const readHash = () => window.location.hash;
const noop = () => () => undefined;

function SuccessCheckmark() {
  return (
    <span className={s.checkBadge} aria-hidden="true">
      <svg className={s.checkSvg} viewBox="0 0 52 52" fill="none">
        <circle className={s.checkCircle} cx="26" cy="26" r="23" />
        <path className={s.checkPath} d="M16.5 26.5L23 33L36 19.5" pathLength={1} />
      </svg>
    </span>
  );
}

export function ThankYou({
  checkin,
  kiosk,
  engagement,
}: {
  checkin: boolean;
  kiosk: boolean;
  engagement: PublicEngagementData;
}) {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const hash = useSyncExternalStore(subscribeHash, readHash, () => "");
  const token = mounted ? tokenFromHash(hash) : null;
  const fresh = mounted ? recallReceipt() : null;

  const [fetched, setFetched] = useState<ConfirmationDetails | null>(null);
  const [lookup, setLookup] = useState<LookupState>("idle");
  const [done, setDone] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(KIOSK_SECONDS);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // One-time read-only lookup only when the page is refreshed without in-memory
  // receipt data, so actual date/time/session remain accurate without polling.
  useEffect(() => {
    if (!mounted || fresh || !token || kiosk) return;
    let active = true;
    fetch("/api/queue/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      referrerPolicy: "no-referrer",
      body: JSON.stringify({ token }),
      signal: AbortSignal.timeout(8_000),
    })
      .then(async (response) => {
        if (!active) return;
        if (response.status === 503) return setLookup("unavailable");
        if (response.status === 404 || !response.ok) return setLookup("missing");
        const body = (await response.json()) as {
          ok?: boolean;
          status?: { checkedInAt?: string; clinicDate?: string; session?: OpSession };
        };
        if (body.ok && body.status) {
          setFetched({
            checkedInAt: body.status.checkedInAt,
            clinicDate: body.status.clinicDate,
            session: body.status.session,
          });
          setLookup("resolved");
        } else {
          setLookup("missing");
        }
      })
      .catch(() => {
        if (active) setLookup("unavailable");
      });
    return () => {
      active = false;
    };
  }, [mounted, fresh, token, kiosk]);

  // Shared clinic tablet: clear the screen for the next patient after a brief window.
  const leave = useCallback(() => {
    forgetReceipt();
    window.location.replace(startHref(checkin, true));
  }, [checkin]);

  useEffect(() => {
    if (!kiosk || !mounted) return;
    const endsAt = Date.now() + KIOSK_SECONDS * 1000;
    const timer = window.setInterval(() => {
      const left = Math.ceil((endsAt - Date.now()) / 1000);
      if (left <= 0) {
        window.clearInterval(timer);
        leave();
      } else {
        setSecondsLeft(left);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [kiosk, mounted, leave]);

  useEffect(() => {
    if (mounted) headingRef.current?.focus({ preventScroll: true });
  }, [mounted]);

  const closePage = () => {
    forgetReceipt();
    window.history.replaceState(null, "", window.location.pathname);
    setFetched(null);
    setDone(true);
  };

  const confirmation: ConfirmationDetails | null = fresh
    ? {
        checkedInAt: fresh.checkedInAt,
        clinicDate: fresh.clinicDate,
        session: fresh.session,
      }
    : fetched;

  const phoneHref = `tel:${clinicContact.phone.replace(/[^\d+]/g, "")}`;

  if (!mounted) {
    return (
      <div className={s.page}>
        <main id="main-content" className={s.wrap} />
      </div>
    );
  }

  if (done) {
    return (
      <div className={s.page}>
        <main id="main-content" className={s.wrap}>
          <ClinicHeader />
          <section className={s.closing} aria-labelledby="ty-title">
            <Heartbeat />
            <h1 id="ty-title" ref={headingRef} tabIndex={-1} className={s.title}>
              Thank you for <em className={s.accent}>visiting</em>
            </h1>
            <p className={s.lead}>You can now close this page. Take care, and we’ll see you soon.</p>
            <Link className={s.secondary} href={startHref(checkin, false)}>
              Start a new registration
            </Link>
          </section>
        </main>
      </div>
    );
  }

  // No confirmed registration in memory and no valid token lookup.
  if (!confirmation && !token) {
    return (
      <div className={s.page}>
        <main id="main-content" className={s.wrap}>
          <ClinicHeader />
          <section className={s.closing} aria-labelledby="ty-title">
            <Heartbeat />
            <h1 id="ty-title" ref={headingRef} tabIndex={-1} className={s.title}>
              We can’t show this <em className={s.accent}>confirmation</em>
            </h1>
            <p className={s.lead}>
              For your privacy this page doesn’t keep your details. If you’ve just registered, our reception team can
              confirm your check-in.
            </p>
            <a className={s.primary} href={phoneHref}>
              Call reception: {clinicContact.phone}
            </a>
            <Link className={s.secondary} href={startHref(checkin, kiosk)}>
              Start a new registration
            </Link>
          </section>
        </main>
      </div>
    );
  }

  if (!confirmation && token && lookup === "idle" && !kiosk) {
    return (
      <div className={s.page}>
        <main id="main-content" className={s.wrap}>
          <ClinicHeader />
          <section className={s.closing} aria-labelledby="ty-title">
            <Heartbeat />
            <h1 id="ty-title" ref={headingRef} tabIndex={-1} className={s.title}>
              Confirming your <em className={s.accent}>registration</em>
            </h1>
            <p className={s.lead} role="status">
              One moment, please.
            </p>
          </section>
        </main>
      </div>
    );
  }

  if (!confirmation && token && (lookup === "missing" || lookup === "unavailable")) {
    return (
      <div className={s.page}>
        <main id="main-content" className={s.wrap}>
          <ClinicHeader />
          <section className={s.closing} aria-labelledby="ty-title">
            <Heartbeat />
            <h1 id="ty-title" ref={headingRef} tabIndex={-1} className={s.title}>
              We can’t show this <em className={s.accent}>confirmation</em>
            </h1>
            <p className={s.lead}>
              For your privacy this page doesn’t keep your details. If you’ve just registered, our reception team can
              confirm your check-in.
            </p>
            <a className={s.primary} href={phoneHref}>
              Call reception: {clinicContact.phone}
            </a>
            <Link className={s.secondary} href={startHref(checkin, kiosk)}>
              Start a new registration
            </Link>
          </section>
        </main>
      </div>
    );
  }

  const checkInDate = confirmation?.checkedInAt
    ? formatDateFromISO(confirmation.checkedInAt)
    : confirmation?.clinicDate
      ? formatDateIN(confirmation.clinicDate)
      : formatDateIN(registrationDateIST());

  const checkInTime = confirmation?.checkedInAt ? formatTimeIST(confirmation.checkedInAt) : "Confirmed";
  const sessionLabel = confirmation?.session ? OP_SESSION_LABEL[confirmation.session] : "Clinic OP";

  return (
    <div className={s.page}>
      <div className={s.wash} aria-hidden="true" />
      <main id="main-content" className={s.wrap}>
        <ClinicHeader />

        <section className={s.hero} aria-labelledby="ty-title">
          <Heartbeat />
          <SuccessCheckmark />
          <p className={s.eyebrow}>THE BIRTHWAVE</p>
          <h1 id="ty-title" ref={headingRef} tabIndex={-1} className={s.title}>
            You’re <em className={s.accent}>all checked in.</em>
          </h1>
          <p className={s.heroConfirm} role="status">
            Your registration has been successfully confirmed.
          </p>
          <p className={s.lead}>
            Thank you for choosing The Birthwave. Please make yourself comfortable. Our care team will guide you through
            the next steps.
          </p>
        </section>

        <section className={s.confirmCard} aria-labelledby="confirm-card-title">
          <div className={s.confirmHeader}>
            <span className={s.confirmPill}>
              <Check size={15} strokeWidth={2.4} aria-hidden="true" />
              Registration successful
            </span>
            <h2 id="confirm-card-title" className="sr-only">
              Registration confirmation details
            </h2>
          </div>

          <dl className={s.confirmFacts}>
            <div className={s.factItem}>
              <dt>Check-in date</dt>
              <dd>{checkInDate}</dd>
            </div>
            <div className={s.factItem}>
              <dt>Check-in time</dt>
              <dd>{checkInTime}</dd>
            </div>
            <div className={s.factItem}>
              <dt>Consultation session</dt>
              <dd>{sessionLabel}</dd>
            </div>
          </dl>

          <p className={s.confirmNote}>Our reception team has successfully received your registration details.</p>
        </section>

        {kiosk ? (
          <section className={s.kiosk} aria-labelledby="kiosk-title">
            <div>
              <h2 id="kiosk-title" className={s.kioskTitle}>
                All done on this tablet
              </h2>
              <p className={s.fine}>
                For your privacy, this screen automatically clears for the next patient in {secondsLeft} seconds.
              </p>
            </div>
            <button type="button" className={s.primary} onClick={leave}>
              Done — clear this screen
            </button>
          </section>
        ) : null}

        <EngagementSections engagement={engagement} kiosk={kiosk} />

        {!kiosk ? (
          <div className={s.doneRow}>
            <button type="button" className={s.secondary} onClick={closePage}>
              Clear confirmation from this screen
            </button>
          </div>
        ) : null}
      </main>
    </div>
  );
}
