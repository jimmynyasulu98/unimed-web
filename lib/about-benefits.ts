import { prisma } from "@/lib/prisma";
import {
  normalizeAboutBenefitIcon,
  type AboutBenefitIcon
} from "@/lib/about-benefit-icons";

export type AboutBenefitItem = {
  title: string;
  text: string;
  icon: AboutBenefitIcon;
};

export const fallbackAboutBenefits: AboutBenefitItem[] = [
  {
    icon: "Stethoscope",
    title: "No Drug Brand Restrictions",
    text: "All drug brands are covered. Please refer to the UNIMED exclusions for details on excluded treatments."
  },
  {
    icon: "Activity",
    title: "Flexibility",
    text: "The in-house arrangement provides a flexible environment for the scheme's operations and ease of interaction between the scheme and its members. Special consideration is given to members with special needs."
  },
  {
    icon: "ShieldCheck",
    title: "Commitment to Customer Service",
    text: "The Scheme is dedicated to customer service and is accessible 24/7 using various means of communication to ensure uninterrupted service delivery to members. Please see our contacts page."
  },
  {
    icon: "TrendingUp",
    title: "Commitment to Service Improvement",
    text: "The Scheme has a comprehensive data management system that informs continuous quality improvement."
  },
  {
    icon: "Stethoscope",
    title: "Your healthcare is our core responsibility",
    text: "UNIMED solely exists to provide healthcare services to its members."
  },
  {
    icon: "Banknote",
    title: "Lower Cost of Healthcare",
    text: "Being in-house and not-for-profit, UNIMED provides high-quality healthcare services at lower premiums."
  }
];

export async function getAboutBenefits(): Promise<AboutBenefitItem[]> {
  try {
    const benefits = await prisma.aboutBenefit.findMany({
      where: {
        published: true
      },
      orderBy: [
        {
          sortOrder: "asc"
        },
        {
          title: "asc"
        }
      ],
      select: {
        title: true,
        text: true,
        icon: true
      }
    });

    if (benefits.length === 0) {
      return fallbackAboutBenefits;
    }

    return benefits.map((benefit) => ({
      title: benefit.title,
      text: benefit.text,
      icon: normalizeAboutBenefitIcon(benefit.icon)
    }));
  } catch {
    return fallbackAboutBenefits;
  }
}

export type { AboutBenefitIcon };
