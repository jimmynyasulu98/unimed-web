"use client";

export function MediaFilterButton({
  active,
  children,
  onClick
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      className={`min-h-10 rounded-full border px-5 py-2 text-sm font-bold transition ${
        active
          ? "border-brand-blue bg-brand-blue text-white shadow-soft"
          : "border-border bg-white text-brand-navy hover:border-brand-blue hover:bg-secondary"
      }`}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}
