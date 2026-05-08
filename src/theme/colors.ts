
const palette = {
  white: "#FFFFFF",
  black: "#000000",
  purpleTint: "#EDE9FE",
  purpleShade: "#5B21B6",
} as const;

export const colors = {
  // ─── Brand ──────────────────────────────────────────────────────────────
  primary: "#7C3AED",
  amber: "#F59E0B",

  // ─── Status / semantic ─────────────────────────────────────────────────
  success: "#10B981",
  successText: "#065F46",
  successBg: "#ECFDF5",

  danger: "#EF4444",
  dangerText: "#991B1B",
  dangerBg: "#FEF2F2",
  dangerBgSoft: "#FEE2E2",

  warningBg: "#FEF3C7",
  warningText: "#92400E",

  longestBg: palette.purpleTint,
  longestText: palette.purpleShade,

  avatarBg: palette.purpleTint,
  avatarText: palette.purpleShade,

  // ─── Surfaces ───────────────────────────────────────────────────────────
  background: "#F5F5F7",
  surface: palette.white,
  surfaceMuted: "#FAFAFA",

  // ─── Text ───────────────────────────────────────────────────────────────
  textPrimary: "#1A1A2E",
  textDefault: "#111827",
  textBody: "#4B5563",
  textLabel: "#374151",
  textSecondary: "#6B7280",
  textMuted: "#9CA3AF",
  textPlaceholder: "#C4C4C4",

  // ─── Borders / dividers ────────────────────────────────────────────────
  border: "#E5E7EB",
  borderSoft: "#F0F0F0",
  divider: "#F3F4F6",
  borderUnchecked: "#D1D5DB",

  // ─── Misc ───────────────────────────────────────────────────────────────
  white: palette.white,
  black: palette.black,
  shadow: palette.black,
  modalBackdrop: "rgba(0,0,0,0.45)",
} as const;

export type AppColors = typeof colors;
