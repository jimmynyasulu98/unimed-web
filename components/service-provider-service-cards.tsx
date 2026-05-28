"use client";

import { ArrowRight, Hospital, ShieldCheck, Stethoscope } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import {
  parseProviderRegion,
  providerRegionToParam,
  providerServiceToParam
} from "@/lib/service-provider-filters";
import type { ProviderService } from "@/lib/service-providers-data";

const services: {
  icon: typeof Hospital;
  service: ProviderService;
  title: string;
  text: string;
}[] = [
  {
    icon: Hospital,
    service: "Hospital",
    title: "Hospital Services",
    text: "Access general and specialised care including OPD, inpatient, surgery, maternity and related services."
  },
  {
    icon: Stethoscope,
    service: "Optical",
    title: "Optical Providers",
    text: "Find accredited optical providers for eye care, consultations and eyewear subject to cover limits."
  },
  {
    icon: ShieldCheck,
    service: "Dental",
    title: "Dental Care",
    text: "Access dental consultations, treatments and procedures at approved dental providers."
  }
];

export function ServiceProviderServiceCards() {
  const searchParams = useSearchParams();
  const searchParamString = searchParams?.toString() || "";
  const currentRegion = parseProviderRegion(searchParams?.get("region") || null);

  return (
    <div className="grid gap-5 md:grid-cols-3">
      {services.map(({ icon: Icon, service, title, text }) => {
        const params = new URLSearchParams(searchParamString);
        params.set("region", providerRegionToParam(currentRegion));
        params.set("service", providerServiceToParam(service));

        return (
          <Card className="shadow-none" key={title}>
            <CardContent className="flex gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white">
                <Icon className="h-8 w-8" />
              </div>
              <div>
                <h2 className="text-lg font-black text-brand-blue">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-brand-ink">{text}</p>
                <Link
                  className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-blue hover:text-brand-gold"
                  href={`/service-providers?${params.toString()}#provider-directory`}
                >
                  Learn more
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
