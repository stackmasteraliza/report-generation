const SPECIAL_CASES = {
  asias: "Asia's",
  smes: "SMEs",
  ngos: "NGOs",
  npos: "NPOs",
  aces: "ACES",
};

const REVERSE_SPECIAL_CASES = {
  "asia's": "ASIAS",
  "smes": "SMES",
  "ngos": "NGOS",
  "npos": "NPOS",
  "aces": "ACES",
};

const toTitleCase = (word) => {
  if (!word) return "";
  const lower = word.toLowerCase();
  if (SPECIAL_CASES[lower]) {
    return SPECIAL_CASES[lower];
  }
  return lower.replace(/^[a-z]/, (char) => char.toUpperCase());
};

export const formatEnumLabel = (value) => {
  if (!value) return "";
  return value
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((segment) => toTitleCase(segment))
    .join(" ")
    .trim();
};

export const toEnumFormat = (value) => {
  if (!value) return "";
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      // Check if it's a special case that needs specific enum format
      if (REVERSE_SPECIAL_CASES[lower]) {
        return REVERSE_SPECIAL_CASES[lower];
      }
      // Remove apostrophes and convert to uppercase
      return word.replace(/'/g, "").toUpperCase();
    })
    .join("_")
    .trim();
};
