export const defaultFinancialYear = {
  label: "2026 - 2027",
  slug: "2026-2027",
  startsAt: "2026-07-01T00:00:00.000Z",
  endsAt: "2027-06-30T23:59:59.999Z",
  sortOrder: 1,
  published: true
};

export const defaultCovers = [
  {
    title: "Comprehensive Cover",
    slug: "comprehensive-cover",
    audience: "Staff and dependants",
    description:
      "For senior members of staff and their dependants of UNIMA, LUANAR, MUBAS and KUHeS.",
    sortOrder: 1
  },
  {
    title: "Standard Cover",
    slug: "standard-cover",
    audience: "Junior staff and dependants",
    description:
      "For junior members of staff and their dependants of UNIMA, LUANAR, MUBAS and KUHeS.",
    sortOrder: 2
  },
  {
    title: "Student Cover",
    slug: "student-cover",
    audience: "Undergraduate students",
    description:
      "For all bonafide undergraduate students of UNIMA, LUANAR, MUBAS and KUHeS.",
    sortOrder: 3
  },
  {
    title: "Comprehensive Ex Cover",
    slug: "comprehensive-ex-cover",
    audience: "Retirees, resignees and foreign students",
    description:
      "For UNIMA, LUANAR, MUBAS and KUHeS resignees, retirees and foreign students.",
    sortOrder: 4
  },
  {
    title: "Zikomo Cover",
    slug: "zikomo-cover",
    audience: "Parents and extended family",
    description:
      "For parents and extended family members of principal members.",
    sortOrder: 5
  },
  {
    title: "Abale Cover",
    slug: "abale-cover",
    audience: "Standard cover family members",
    description:
      "For parents and extended family members under a principal member's Standard cover.",
    sortOrder: 6
  },
  {
    title: "Standard Ex Cover",
    slug: "standard-ex-cover",
    audience: "Retirees and resignees",
    description:
      "For UNIMA, LUANAR, MUBAS and KUHeS resignees and retirees who prefer to continue with UNIMED.",
    sortOrder: 7
  }
];

const commonBenefitRows = [
  {
    category: "External Hospitals",
    icon: "building",
    details: [
      "75% cover of the treatment and travelling cost.",
      "UNIMED highly recommends hospitals in India, RSA and Kenya.",
      "Requires UNIMED pre-authorization.",
      "To be paid directly by UNIMED to the service provider.",
      "Only on referral from Malawi by a specialist."
    ]
  },
  {
    category: "Acute pharmacy medication",
    icon: "pill",
    details: [
      "85% cover in UNIMED accredited service providers.",
      "Subject to the overall annual limit."
    ]
  },
  {
    category: "Chronic pharmacy medication",
    icon: "calendar-plus",
    details: [
      "85% cover in UNIMED accredited service providers.",
      "Subject to the overall annual limit.",
      "UNIMED will allow a monthly supply of drugs."
    ]
  },
  {
    category: "Minor Procedures",
    icon: "clipboard-check",
    details: [
      "100% in Government and CHAM hospitals.",
      "85% in private hospitals subject to the overall annual limit."
    ]
  },
  {
    category: "Optical Benefits",
    icon: "glasses",
    details: [
      "One eye test every 24 months.",
      "Frames and lenses are covered once every 24 months.",
      "UNIMED pre-authorization required."
    ]
  },
  {
    category: "Maternity services: Antenatal, delivery and Postnatal",
    icon: "baby",
    details: [
      "100% cover in Government and CHAM hospitals.",
      "85% cover in private hospitals.",
      "Benefit subject to the overall annual limit.",
      "Covered once every 3 years.",
      "UNIMED pre-authorization required."
    ]
  },
  {
    category: "General Dentistry: Cleaning, extraction, filling, denture placement",
    icon: "tooth",
    details: [
      "85% cover.",
      "Subject to the overall annual limit.",
      "Check-up or cleaning limited to once every 6 months."
    ]
  },
  {
    category: "Specialized Dentistry: Inlays, crowns, root implants and bridges",
    icon: "tooth",
    details: [
      "Covered at a maximum of K500,000.00 per annum.",
      "UNIMED pre-authorization required."
    ]
  },
  {
    category: "Specialized Dentistry: Orthodontics",
    icon: "tooth",
    details: [
      "Covered at a maximum of K1,000,000.00 per annum.",
      "UNIMED pre-authorization required."
    ]
  },
  {
    category: "Audiology",
    icon: "ear",
    details: [
      "Hearing aids are covered once every four years.",
      "Subject to a limit of MK1,000,000.00.",
      "UNIMED pre-authorization required."
    ]
  },
  {
    category: "Physiotherapy",
    icon: "activity",
    details: [
      "100% cover in Government and CHAM hospitals.",
      "85% cover in private hospitals.",
      "UNIMED pre-authorization required."
    ]
  },
  {
    category: "Psychiatry",
    icon: "brain",
    details: [
      "100% cover.",
      "Subject to the overall annual limit."
    ]
  },
  {
    category: "Medical Check-ups",
    icon: "heart-pulse",
    details: [
      "50% cover once per annum.",
      "UNIMED pre-authorization required."
    ]
  },
  {
    category: "Medical Examinations",
    icon: "clipboard-list",
    details: [
      "Subject to an annual limit of K100,000.00.",
      "For education purposes only.",
      "UNIMED pre-authorization required."
    ]
  },
  {
    category: "All hospital admissions and procedures",
    icon: "hospital",
    details: [
      "100% cover in Government hospitals and CHAM hospitals, subject to the overall annual limit.",
      "85% cover in private hospitals subject to the overall annual limit.",
      "Cover limited to general wards for admissions and procedures in private hospitals.",
      "UNIMED pre-authorization required."
    ]
  }
];

export const defaultCoverFaqs = [
  {
    question: "What is the waiting period for maternity services?",
    answer:
      "A 12 month waiting period applies for maternity services, including antenatal, delivery and postnatal care. Dependants who join later than the principal member may also have waiting periods applied."
  },
  {
    question: "Do I need pre-authorization for all treatments?",
    answer:
      "Not every treatment needs pre-authorization, but specialist services, admissions, procedures, maternity care, optical benefits and high-value services normally require approval from UNIMED before treatment."
  },
  {
    question: "What is the annual limit for this cover?",
    answer:
      "Annual limits depend on the benefit category and hospital type. Review the benefit schedule for the selected cover or contact UNIMED for guidance."
  },
  {
    question: "Which hospitals are covered under this scheme?",
    answer:
      "Members can access accredited Government, CHAM and private hospitals according to the rules of their cover. The latest provider list is available on the Service Providers page."
  }
];

export function buildCoverDetails(cover) {
  const universityAudience = cover.description.replace(/\.$/, "");
  const base = {
    eligibilitySummary: cover.audience,
    waitingPeriod: "12 Months",
    annualLimit: "Depending on benefit category and hospital type.",
    hospitalCover: "Government, CHAM and Private Hospitals",
    eligibilityDetails: [
      universityAudience,
      "Eligible dependants may include spouse, biological children or adopted children according to scheme rules."
    ],
    waitingPeriodDetails: [
      "A 12 month waiting period applies for maternity services, including antenatal, delivery and postnatal care.",
      "Waiting periods may be imposed on dependants who join the scheme later than the principal member."
    ],
    noteTitle: "Note:",
    noteItems: [
      "UNIMED offers 85% cover in selected private hospitals and 100% in CHAM and government hospitals.",
      "Please refer to the approved list of service providers.",
      "Chronic conditions include diseases such as diabetes, hypertension and peptic ulcers.",
      "Please refer to UNIMED exclusions."
    ],
    schedulePdfUrl: "/downloads#covers-benefits-and-exclusions"
  };

  const overrides = {
    "comprehensive-cover": {
      eligibilitySummary: "UNIMA staff, LUANAR, MUBAS, KUHeS staff and postgraduate students",
      annualLimit: "Up to 100%",
      eligibilityDetails: [
        "Senior members of staff and their dependants (spouse, biological or adopted children) of UNIMA, LUANAR, MUBAS and KUHeS.",
        "LUANAR postgraduate students."
      ]
    },
    "standard-cover": {
      eligibilitySummary: "Junior staff and eligible dependants",
      annualLimit: "Up to 100% in approved facilities",
      eligibilityDetails: [
        "Junior members of staff and their eligible dependants of UNIMA, LUANAR, MUBAS and KUHeS.",
        "Dependants are covered according to applicable membership rules."
      ]
    },
    "student-cover": {
      eligibilitySummary: "Bonafide undergraduate students",
      waitingPeriod: "Academic Year Cover",
      annualLimit: "Student benefit limits apply",
      hospitalCover: "University clinics and accredited providers",
      eligibilityDetails: [
        "All bonafide undergraduate students of UNIMA, LUANAR, MUBAS and KUHeS.",
        "Students must be actively registered with a participating university."
      ],
      waitingPeriodDetails: [
        "Student cover follows the academic registration cycle.",
        "Students should complete registration during the official UNIMED registration period or visit the UNIMED office with a valid student identification card."
      ]
    },
    "zikomo-cover": {
      eligibilitySummary: "Parents and extended family of principal members",
      annualLimit: "Zikomo benefit limits apply",
      eligibilityDetails: [
        "Parents and extended family members of principal members.",
        "This cover is intended for eligible relatives who are not covered as spouse or children under the principal member."
      ]
    },
    "abale-cover": {
      eligibilitySummary: "Parents and extended family under Standard cover",
      annualLimit: "Abale benefit limits apply",
      eligibilityDetails: [
        "Parents and extended family members under a principal member's Standard cover.",
        "Eligibility is subject to Standard cover family membership rules."
      ]
    },
    "comprehensive-ex-cover": {
      eligibilitySummary: "Retirees, resignees and foreign students",
      annualLimit: "Comprehensive Ex benefit limits apply",
      eligibilityDetails: [
        "UNIMA, LUANAR, MUBAS and KUHeS resignees, retirees and foreign students.",
        "Designed for members who qualify to continue with UNIMED after active employment or through approved foreign student participation."
      ]
    },
    "standard-ex-cover": {
      eligibilitySummary: "Retirees and resignees",
      annualLimit: "Standard Ex benefit limits apply",
      eligibilityDetails: [
        "UNIMA, LUANAR, MUBAS and KUHeS resignees and retirees.",
        "Designed for qualifying former members who prefer to continue with UNIMED."
      ]
    }
  };

  return {
    ...base,
    ...(overrides[cover.slug] || {})
  };
}

export function buildBenefitRowsForCover(slug) {
  if (slug === "student-cover") {
    return commonBenefitRows.map((benefit) => ({
      ...benefit,
      details: benefit.details.map((detail) =>
        detail.replace("85% cover", "Cover").replace("100% cover", "Cover")
      )
    }));
  }

  return commonBenefitRows;
}

export function buildFaqsForCover(slug) {
  if (slug === "student-cover") {
    return [
      {
        question: "How do students register for UNIMED cover?",
        answer:
          "UNIMED visits universities during the first semester for student registration. Students who miss registration can visit the UNIMED office with a valid student identification card."
      },
      ...defaultCoverFaqs.slice(1)
    ];
  }

  return defaultCoverFaqs;
}

export function getDefaultCoverPageData(slug) {
  const cover = defaultCovers.find((item) => item.slug === slug);

  if (!cover) {
    return null;
  }

  return {
    ...cover,
    ...buildCoverDetails(cover),
    id: `fallback-${cover.slug}`,
    published: true,
    benefitRows: buildBenefitRowsForCover(cover.slug).map((benefit, index) => ({
      ...benefit,
      id: `fallback-${cover.slug}-${index + 1}`,
      sortOrder: index + 1
    })),
    faqs: buildFaqsForCover(cover.slug).map((faq, index) => ({
      ...faq,
      id: `fallback-${cover.slug}-faq-${index + 1}`,
      sortOrder: index + 1
    })),
    universities: []
  };
}
