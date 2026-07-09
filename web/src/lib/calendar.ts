type CalendarEvent = {
  id: string;
  title: string;
  description?: string | null;
  location?: string | null;
  joinLink?: string | null;
  startsAt: Date;
  endsAt: Date;
};

function toICSDate(d: Date) {
  return d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

export function buildICS(event: CalendarEvent, origin: string) {
  const deepLink = `${origin}/events/${event.id}`;
  const descriptionLines = [event.description ?? "", event.joinLink ? `Join: ${event.joinLink}` : "", `Event page: ${deepLink}`]
    .filter(Boolean)
    .join("\\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//The Circuit//CXO Network//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.id}@thecircuit.example`,
    `DTSTAMP:${toICSDate(new Date())}`,
    `DTSTART:${toICSDate(event.startsAt)}`,
    `DTEND:${toICSDate(event.endsAt)}`,
    `SUMMARY:${escapeICS(event.title)}`,
    `DESCRIPTION:${escapeICS(descriptionLines)}`,
    event.location ? `LOCATION:${escapeICS(event.location)}` : "",
    event.joinLink ? `URL:${event.joinLink}` : `URL:${deepLink}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .filter(Boolean)
    .join("\r\n");
}

function escapeICS(text: string) {
  return text.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\n/g, "\\n");
}

export function googleCalendarUrl(event: CalendarEvent) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${toICSDate(event.startsAt)}/${toICSDate(event.endsAt)}`,
    details: [event.description, event.joinLink].filter(Boolean).join("\n\n"),
    location: event.location ?? event.joinLink ?? "",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function outlookCalendarUrl(event: CalendarEvent) {
  const params = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: event.title,
    startdt: event.startsAt.toISOString(),
    enddt: event.endsAt.toISOString(),
    body: [event.description, event.joinLink].filter(Boolean).join("\n\n"),
    location: event.location ?? event.joinLink ?? "",
  });
  return `https://outlook.office.com/calendar/0/deeplink/compose?${params.toString()}`;
}
