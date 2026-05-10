import Image from "next/image";
import Link from "next/link";
import { ChevronDown, KeyRound, LogOut } from "lucide-react";
import { logoutAction } from "@/app/login/actions";
import type { AuthUser } from "@/lib/auth";

export function DashboardProfileMenu({ user }: { user: AuthUser }) {
  const displayName = user.name || user.email.split("@")[0] || "Admin User";
  const roleLabel = user.role
    .toLowerCase()
    .replace(/^\w/, (letter) => letter.toUpperCase());

  return (
    <details className="group relative">
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-md px-2 py-1 transition hover:bg-secondary [&::-webkit-details-marker]:hidden">
        <Image
          alt={displayName}
          className="h-10 w-10 rounded-full object-cover"
          height={48}
          src="/professional-businesswoman.png"
          width={48}
        />
        <span className="hidden text-left sm:block">
          <span className="block text-xs font-black">{displayName}</span>
          <span className="block text-xs font-semibold text-muted-foreground">
            {roleLabel}
          </span>
        </span>
        <ChevronDown className="h-4 w-4 transition group-open:rotate-180" />
      </summary>

      <div className="absolute right-0 top-full z-30 mt-2 w-64 overflow-hidden rounded-md border bg-white shadow-soft">
        <div className="border-b px-4 py-3">
          <p className="text-sm font-black">{displayName}</p>
          <p className="mt-0.5 truncate text-xs font-medium text-muted-foreground">
            {user.email}
          </p>
        </div>
        <div className="p-2">
          <Link
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-bold text-brand-navy transition hover:bg-secondary"
            href="/dashboard/change-password"
          >
            <KeyRound className="h-4 w-4" />
            Change Password
          </Link>
        </div>
        <form action={logoutAction} className="border-t p-2">
          <button
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-bold text-red-700 transition hover:bg-red-50"
            type="submit"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </form>
      </div>
    </details>
  );
}
