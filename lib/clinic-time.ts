// "Today" and "now" at the clinic, matching the server's CLINIC_TIMEZONE
const timeZone = process.env.NEXT_PUBLIC_CLINIC_TIMEZONE || "Asia/Kolkata";

/** YYYY-MM-DD */
export function clinicDate(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());
}

/** HH:mm */
export function clinicTime(): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
}
