export type Accent = "teal" | "orange" | "blue" | "purple" | "green";

export const ACCENT_HEX: Record<Accent, string> = {
  teal: "#00a896",
  orange: "#ff7043",
  blue: "#29b6f6",
  purple: "#ab47bc",
  green: "#66bb6a",
};

export const ACCENT_STYLES: Record<Accent, { badge: string; text: string; gradient: string; line: string }> = {
  teal: {
    badge: "bg-[#00a896]/15 text-[#00a896]",
    text: "text-[#00a896]",
    gradient: "from-[#00a896]/15 via-[#00a896]/5 to-transparent",
    line: "bg-[#00a896]",
  },
  orange: {
    badge: "bg-[#ff7043]/15 text-[#ff7043]",
    text: "text-[#ff7043]",
    gradient: "from-[#ff7043]/15 via-[#ff7043]/5 to-transparent",
    line: "bg-[#ff7043]",
  },
  blue: {
    badge: "bg-[#29b6f6]/15 text-[#29b6f6]",
    text: "text-[#29b6f6]",
    gradient: "from-[#29b6f6]/15 via-[#29b6f6]/5 to-transparent",
    line: "bg-[#29b6f6]",
  },
  purple: {
    badge: "bg-[#ab47bc]/15 text-[#ab47bc]",
    text: "text-[#ab47bc]",
    gradient: "from-[#ab47bc]/15 via-[#ab47bc]/5 to-transparent",
    line: "bg-[#ab47bc]",
  },
  green: {
    badge: "bg-[#66bb6a]/15 text-[#66bb6a]",
    text: "text-[#66bb6a]",
    gradient: "from-[#66bb6a]/15 via-[#66bb6a]/5 to-transparent",
    line: "bg-[#66bb6a]",
  },
};
