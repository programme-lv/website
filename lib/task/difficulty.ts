type Difficulty = {
  label: string;
  className: string;
  /** The same colors for images, where Tailwind classes do not work. */
  background: string;
  color: string;
};

export const DIFFICULTIES: Record<number, Difficulty> = {
  1: { label: "vienkāršs", className: "bg-green-100 text-green-800", background: "#dcfce7", color: "#166534" },
  2: { label: "iesildošs", className: "bg-sky-100 text-sky-800", background: "#e0f2fe", color: "#075985" },
  3: { label: "viltīgs", className: "bg-violet-100 text-violet-800", background: "#ede9fe", color: "#5b21b6" },
  4: { label: "sarežģīts", className: "bg-yellow-100 text-yellow-800", background: "#fef9c3", color: "#854d0e" },
  5: { label: "ezoterisks", className: "bg-red-100 text-red-800", background: "#fee2e2", color: "#991b1b" },
};

export const DIFFICULTY_LEVELS = Object.keys(DIFFICULTIES).map(Number);
