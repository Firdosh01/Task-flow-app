/** Dates are calendar days `yyyy-mm-dd` in the device's timezone, times are 24h `HH:mm`. */
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const pad = (n: number) => String(n).padStart(2, "0");

export const toISO = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const today = () => toISO(new Date());

export const fromISO = (iso: string) => {
  const [y, m, d] = String(iso).split("-").map(Number);
  const date = new Date(y, m - 1, d);
  // A missing or malformed value from the server must not crash a screen.
  return Number.isNaN(date.getTime()) ? new Date() : date;
};

export const addDays = (iso: string, days: number) => {
  const d = fromISO(iso);
  d.setDate(d.getDate() + days);
  return toISO(d);
};

export const daysBetween = (from: string, to: string) =>
  Math.round((fromISO(to).getTime() - fromISO(from).getTime()) / 86_400_000);

export const monthName = (monthIndex: number) => MONTHS[monthIndex];
export const shortMonth = (iso: string) =>
  MONTHS[fromISO(iso).getMonth()].slice(0, 3);
export const weekday = (iso: string) => WEEKDAYS[fromISO(iso).getDay()];
export const dayOfMonth = (iso: string) => fromISO(iso).getDate();

/** 01 May, 2022 */
export const formatLong = (iso: string) => {
  const d = fromISO(iso);
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]}, ${d.getFullYear()}`;
};

/** 10:00 AM */
export const formatTime = (time: string) => {
  const [h, m] = String(time || "00:00")
    .split(":")
    .map(Number);
  return `${pad(h % 12 || 12)}:${pad(m || 0)} ${h >= 12 ? "PM" : "AM"}`;
};
