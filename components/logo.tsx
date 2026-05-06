import Image from "next/image";

export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center justify-center bordershadow-sm">
        <Image
          src="/new_UnimaLogo.png"
          alt="UNIMED Logo"
          width={80}
          height={80}
          style={{ width: "auto" }}
          className="h-20"
          priority
        />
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
