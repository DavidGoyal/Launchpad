import { Duration } from "moment";

export function formatDuration(duration: Duration) {
  const formatted = `${String(duration.days()).padStart(2, "0")}:${String(
    duration.hours()
  ).padStart(2, "0")}:${String(duration.minutes()).padStart(2, "0")}:${String(
    duration.seconds()
  ).padStart(2, "0")}`;

  return formatted;
}
