// assets/js/config.js
// Central configuration for Grace Funeral Service (Grace Group Trading (Pty) Ltd).

export const APP_CONFIG = Object.freeze({
  brandName: "Grace Funeral Service",
  legalEntity: "Grace Group Trading (Pty) Ltd",
  underwriter: "SAFRICAN",
  administrator: "Econo Group Schemes",
  fspNumber: "13413",
  branch: {
    code: "MATATIELE",
    name: "Matatiele Branch",
    addressLine1: "98 High Street",
    addressLine2: "Matatiele, 4730",
    phones: ["083 247 0864", "079 790 5124"],
    whatsappPrimary: "27832470864",
    whatsappSecondary: "27797905124",
    email: "nthakoana.sekese@gmail.com",
    hours: {
      emergency: "24/7 Family Assistance",
      weekdays: "Mon – Fri: 08:00 – 17:00",
      saturday: "Sat: 08:00 – 14:00 (closes ~14:00)"
    }
  },
  rules: {
    joiningFeeZar: 200,
    waitingPeriodMonths: 6,
    lapseConsecutiveUnpaidMonths: 3,
    archiveReviewMonths: 6,
    maxDocsPerSlot: 3,
    mediaExpiryDays: 14,
    smsMaxChars: 160,
    smsOptOutSuffix: "Reply STOP to opt out"
  },
  packages: [
    {
      code: "PLAN-A",
      name: "Plan A (Full Service)",
      startingMonthlyZar: 170,
      cashAlternativeZar: 12000,
      tiers: [
        { label: "Individual (< 65 yrs)", monthlyZar: 170 },
        { label: "Individual (> 65 yrs)", monthlyZar: 260 },
        { label: "Single Parent", monthlyZar: 180 },
        { label: "Member + Spouse (< 65 yrs)", monthlyZar: 200 },
        { label: "Family (> 65 yrs)", monthlyZar: 280 },
        { label: "Children (> 21 yrs)", monthlyZar: 80 }
      ]
    },
    {
      code: "PLAN-B",
      name: "Plan B",
      startingMonthlyZar: 70,
      cashAlternativeZar: 3000,
      tiers: [
        { label: "No ID Single", monthlyZar: 70 },
        { label: "Family", monthlyZar: 130 }
      ]
    },
    {
      code: "PLAN-C",
      name: "Plan C (All Ages)",
      startingMonthlyZar: 100,
      cashAlternativeZar: 0,
      tiers: [
        { label: "All Ages Including Dependants", monthlyZar: 100 }
      ]
    },
    {
      code: "FULL-BURIAL-50K",
      name: "Non-Client Full Burial Package",
      onceOffZar: 50000
    }
  ]
});
