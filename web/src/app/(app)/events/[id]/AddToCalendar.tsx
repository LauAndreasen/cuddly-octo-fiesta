"use client";

export function AddToCalendar({
  eventId,
  googleUrl,
  outlookUrl,
}: {
  eventId: string;
  googleUrl: string;
  outlookUrl: string;
}) {
  function track() {
    fetch(`/api/events/${eventId}/track`, { method: "POST" }).catch(() => {});
  }

  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={googleUrl}
        target="_blank"
        rel="noreferrer"
        onClick={track}
        className="tap-target inline-flex items-center rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:border-muted-soft"
      >
        Google Calendar
      </a>
      <a
        href={outlookUrl}
        target="_blank"
        rel="noreferrer"
        onClick={track}
        className="tap-target inline-flex items-center rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:border-muted-soft"
      >
        Outlook
      </a>
      <a
        href={`/api/events/${eventId}/ics`}
        onClick={track}
        className="tap-target inline-flex items-center rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:border-muted-soft"
      >
        Apple / ICS file
      </a>
    </div>
  );
}
