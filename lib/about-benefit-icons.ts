export const ABOUT_BENEFIT_ICON_VALUES = [
  "Activity",
  "Banknote",
  "Headphones",
  "ShieldCheck",
  "Stethoscope",
  "TrendingUp"
] as const;

export type AboutBenefitIcon = (typeof ABOUT_BENEFIT_ICON_VALUES)[number];

export function normalizeAboutBenefitIcon(value: string): AboutBenefitIcon {
  return ABOUT_BENEFIT_ICON_VALUES.includes(value as AboutBenefitIcon)
    ? (value as AboutBenefitIcon)
    : "Stethoscope";
}
