import { ShieldCheck } from "lucide-react";

export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-14 w-12 items-center justify-center rounded-b-md border border-brand-gold/40 bg-white text-brand-blue shadow-sm">
        <ShieldCheck className="h-8 w-8" />
      </div>
      <div className="leading-none">
        <div className="text-2xl font-black tracking-normal text-brand-blue">
          UNIMED
        </div>
        <div className="mt-1 max-w-[150px] text-[10px] font-bold uppercase leading-tight text-brand-navy">
          University of Malawi Medical Scheme
        </div>
      </div>
    </div>
  );
}
