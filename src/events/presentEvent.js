export function presentEvent(event, index) {
  const date = new Date(event.eventDate);
  const dayStart = new Date(date);
  dayStart.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return {
    id: event._id,
    title: event.title,
    category: event.category,
    description: event.description,
    month: date.toLocaleString("en-US", { month: "short" }).toUpperCase(),
    monthLong: date.toLocaleString("en-US", { month: "long" }).toUpperCase(),
    day: String(date.getDate()).padStart(2, "0"),
    year: String(date.getFullYear()),
    status: dayStart >= today ? "UPCOMING EVENT" : "PAST EVENT",
    number: String(index + 1).padStart(2, "0"),
    image: event.image?.url || "",
    imageHeading: event.imageHeading || event.title,
    time: event.time || "To be announced",
    venue: event.venue || "To be announced",
    registrationUrl: event.registrationUrl || "",
  };
}
