"use client";
// Dark glass booking card (Lodge). Real date inputs; nights and total update live.
// Reserve shows a local "held" summary (no network). Dates are set after mount to avoid hydration mismatch.
import { useEffect, useState } from "react";
import s from "./BookingCard.module.css";

const DAY = 86400000;
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = (v: string) => { const [y, m, d] = v.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (v: string, n: number) => iso(new Date(parse(v).getTime() + n * DAY + 3600000));

function Cal() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  );
}

export function BookingCard({ title = "Pine Ridge Cabin", place, pricePerNight = 359, currency = "$", maxGuests = 6, cta = "Reserve", note }: {
  title?: string; place?: string; pricePerNight?: number; currency?: string; maxGuests?: number; cta?: string; note?: string;
}) {
  const [today, setToday] = useState("");
  const [checkIn, setIn] = useState("");
  const [checkOut, setOut] = useState("");
  const [guests, setGuests] = useState(2);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    const t = iso(new Date());
    setToday(t); setIn(addDays(t, 7)); setOut(addDays(t, 10));
  }, []);

  const nights = checkIn && checkOut ? Math.round((parse(checkOut).getTime() - parse(checkIn).getTime()) / DAY) : 0;
  const valid = nights > 0;
  const total = valid ? nights * pricePerNight : 0;
  const money = (n: number) => currency + n.toLocaleString("en-US");

  return (
    <form className={s.card} onSubmit={(e) => { e.preventDefault(); if (valid) setHeld(true); }}>
      <header className={s.head}>
        <div><h3>{title}</h3>{place && <p>{place}</p>}</div>
        <p className={s.price}><b>{money(pricePerNight)}</b>/night</p>
      </header>
      <div className={s.dates}>
        <label className={s.chip}>
          <Cal />
          <span><small>Check-in</small>
            <input type="date" value={checkIn} min={today || undefined} required onChange={(e) => {
              const v = e.target.value; setIn(v); setHeld(false);
              if (v && checkOut && checkOut <= v) setOut(addDays(v, 1));
            }} />
          </span>
        </label>
        <label className={s.chip}>
          <Cal />
          <span><small>Check-out</small>
            <input type="date" value={checkOut} min={checkIn ? addDays(checkIn, 1) : undefined} required
              onChange={(e) => { setOut(e.target.value); setHeld(false); }} />
          </span>
        </label>
      </div>
      <div className={s.cells}>
        <div className={s.cell}><small>Nights</small><b>{valid ? nights : "—"}</b></div>
        <div className={s.cell}><small>Guests</small>
          <div className={s.step}>
            <button type="button" aria-label="Fewer guests" disabled={guests <= 1} onClick={() => { setGuests((g) => g - 1); setHeld(false); }}>−</button>
            <b aria-live="polite">{guests}</b>
            <button type="button" aria-label="More guests" disabled={guests >= maxGuests} onClick={() => { setGuests((g) => g + 1); setHeld(false); }}>+</button>
          </div>
        </div>
      </div>
      <div className={s.total}>
        <span>{valid ? `${money(pricePerNight)} × ${nights} night${nights > 1 ? "s" : ""}` : "Pick a check-out after check-in"}</span>
        <b>{valid ? money(total) : "—"}</b>
      </div>
      <button className={s.go} type="submit" disabled={!valid}>{cta}{valid ? ` · ${money(total)}` : ""}</button>
      {held && <p className={s.held} role="status">Held for you: {nights} night{nights > 1 ? "s" : ""}, {guests} guest{guests > 1 ? "s" : ""}, {money(total)} total.</p>}
      {note && <p className={s.note}>{note}</p>}
    </form>
  );
}
