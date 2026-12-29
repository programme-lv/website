/**
 * Which drawing of the logo the header shows on a date. In a season only the
 * colours change. A special day has a drawing of its own. See docs/logo.md.
 */
const seasons = ["winter", "spring", "summer", "autumn"] as const;

const specialDays = {
  "01-01": "newyear",
  "02-14": "heart",
  "03-08": "tulip", // Women's Day
  "03-14": "pi",
  "04-01": "april",
  "06-23": "midsummer",
  "06-28": "pride",
  "09-01": "school",
  "10-31": "halloween",
  "11-18": "latvia", // Independence Day
  "12-24": "christmas",
} as const;

/** First and last day of each LIO round. lio.lv announces the next ones every autumn. */
const contests = [
  ["2027-01-12", "2027-01-12"],
  ["2027-02-24", "2027-02-26"],
  ["2027-03-16", "2027-03-18"],
];

type Season = (typeof seasons)[number];
type SpecialDay = (typeof specialDays)[keyof typeof specialDays] | "easter" | "pixels" | "contest";

/** The day can go past the end of the month: 32 March is 1 April. */
const isoDate = (year: number, month: number, day: number) =>
  new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10);

/** Easter Sunday as a day of March. Carter's algorithm, which is right until 2099. */
function easterInMarch(year: number) {
  let fullMoon = ((204 - 11 * (year % 19)) % 30) + 21;
  if (fullMoon > 48) fullMoon -= 1;
  return fullMoon + 7 - ((year + Math.floor(year / 4) + fullMoon + 1) % 7);
}

/** @param date `yyyy-mm-dd` */
export function logoOn(date: string): Season | SpecialDay {
  const year = Number(date.slice(0, 4));
  const month = Number(date.slice(5, 7));
  const monthAndDay = date.slice(5);

  if (contests.some(([first, last]) => first <= date && date <= last)) return "contest";
  if (date === isoDate(year, 3, easterInMarch(year))) return "easter";
  // Programmers' Day is the 256th day of the year.
  if (date === isoDate(year, 1, 256)) return "pixels";
  if (monthAndDay in specialDays) return specialDays[monthAndDay as keyof typeof specialDays];

  return seasons[Math.floor((month % 12) / 3)];
}
