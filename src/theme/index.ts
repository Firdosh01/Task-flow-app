import { Dimensions } from "react-native";

export const colors = {
  primary: "#5F33E1",
  primaryMid: "#8764FF",
  primarySoft: "#EDE8FF",
  lavender: "#AB94FF",
  ink: "#24252C",
  muted: "#6E6A7C",
  placeholder: "#A9A6B5",
  white: "#FFFFFF",
  danger: "#F0506E",
  dangerSoft: "#FFE7EC",

  pink: "#F478B8",
  pinkSoft: "#FFE4F2",
  violet: "#9260F4",
  violetSoft: "#EDE4FF",
  orange: "#FF9142",
  orangeSoft: "#FFE6D4",
  yellow: "#FFD12E",
  yellowSoft: "#FFF6D4",
  blue: "#0087FF",
  blueSoft: "#E3F2FF",
  cardBlue: "#E7F3FF",
  cardPeach: "#FFE9E1",
  cardLavender: "#F0EBFF",
  cardYellow: "#FFF6DC",
  coral: "#FF7D53",
  coralSoft: "#FFE9E1",
} as const;

export const DESIGN_WIDTH = 375;
export const MAX_CONTENT_WIDTH = 480;

const windowWidth = Math.min(
  Dimensions.get("window").width || DESIGN_WIDTH,
  MAX_CONTENT_WIDTH,
);
const factor = Math.max(0.85, Math.min(windowWidth / DESIGN_WIDTH, 1.15));

export const s = (value: number) => Math.round(value * factor * 2) / 2;

export const radius = { card: s(15), hero: s(24), project: s(19), tile: s(7) };

export const layout = { gutter: s(22), tabBarHeight: s(56) };

export const shadows = {
  card: "0px 4px 32px rgba(0, 0, 0, 0.04)",
  button: "0px 10px 26px rgba(95, 51, 225, 0.28)",
  fab: "0px 8px 20px rgba(95, 51, 225, 0.45)",
} as const;

export const fonts = {
  regular: "LexendDeca_400Regular",
  medium: "LexendDeca_500Medium",
  semibold: "LexendDeca_600SemiBold",
} as const;

export const noOutline = { outlineStyle: "none" } as object;
