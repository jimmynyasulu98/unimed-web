import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  KeyRound,
  Save,
  ShieldCheck,
  Users
} from "lucide-react";
import { deleteDashboardUserAction, updateDashboardUserAction } from "@/app/dashboard/users/actions";
import { DeleteConfirmButton } from "@/components/delete-confirm-button";
import { UserCreateForm } from "@/components/user-create-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Users | UNIMED CMS",
  description: "Manage UNIMED CMS users.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function DashboardUsersPage() {
  const currentUser = await requireAdminUser();
  const [users, counts] = await Promise.all([
    prisma.user.findMany({
      orderBy: [
        { status: "asc" },
        { role: "asc" },
        { email: "asc" }
      ],
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        lastLoginAt: true,
        createdAt: true
      }
    }),
    prisma.user.groupBy({
      by: ["status"],
      _count: {
        _all: true
      }
    })
  ]);
  const activeUsers = counts.find((item) => item.status === "ACTIVE")?._count._all || 0;

  return (
    <div className="min-h-screen bg-[#f6f9fd] px-5 py-8 text-brand-navy">
      <main className="mx-auto grid max-w-6xl gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="outline">
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
          <Button asChild variant="gold">
            <Link href="/dashboard/audit">
              <Clock className="h-4 w-4" />
              Audit Log
            </Link>
          </Button>
        </div>

        <section className="grid gap-3 md:grid-cols-3">
          <StatCard icon={Users} label="Total users" value={users.length} />
          <StatCard icon={BadgeCheck} label="Active users" value={activeUsers} />
          <StatCard
            icon={ShieldCheck}
            label="Administrators"
            value={users.filter((user) => user.role === "ADMIN").length}
          />
        </section>

        <Card className="shadow-soft">
          <CardContent className="p-5 md:p-6">
            <div className="border-b pb-5">
              <p className="text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
                UNIMED CMS
              </p>
              <h1 className="mt-2 text-3xl font-black">Users</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                Add CMS users, assign roles, disable accounts, and remove users
                that should no longer access the dashboard.
              </p>
            </div>

            <section className="mt-5 rounded-md border bg-white p-4">
              <div className="mb-4 flex items-center gap-2 text-brand-blue">
                <KeyRound className="h-5 w-5" />
                <h2 className="text-lg font-black">Add New User</h2>
              </div>
              <UserCreateForm />
            </section>

            <section className="mt-5 grid gap-3">
              {users.map((user) => {
                const isCurrentUser = user.id === currentUser.id;

                return (
                  <article
                    className="grid gap-4 rounded-md border bg-white p-4 xl:grid-cols-[1fr_auto]"
                    key={user.id}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded px-2.5 py-1 text-[11px] font-black ${roleClass(user.role)}`}>
                          {formatRole(user.role)}
                        </span>
                        <span className={`rounded px-2.5 py-1 text-[11px] font-black ${statusClass(user.status)}`}>
                          {formatStatus(user.status)}
                        </span>
                        {isCurrentUser ? (
                          <span className="rounded bg-brand-gold/15 px-2.5 py-1 text-[11px] font-black text-brand-gold">
                            You
                          </span>
                        ) : null}
                      </div>
                      <h2 className="mt-3 text-lg font-black leading-6">
                        {user.name || user.email}
                      </h2>
                      <p className="mt-1 text-sm font-bold text-brand-blue">
                        {user.email}
                      </p>
                      <p className="mt-2 text-xs font-semibold text-muted-foreground">
                        Created {formatDateTime(user.createdAt)}
                        {user.lastLoginAt
                          ? ` · Last login ${formatDateTime(user.lastLoginAt)}`
                          : " · No login yet"}
                      </p>
                    </div>

                    <div className="grid gap-3 xl:min-w-[440px]">
                      <form
                        action={updateDashboardUserAction}
                        className="grid gap-2 sm:grid-cols-[1fr_150px_135px_auto]"
                      >
                        <input name="id" type="hidden" value={user.id} />
                        {isCurrentUser ? (
                          <>
                            <input name="role" type="hidden" value={user.role} />
                            <input name="status" type="hidden" value={user.status} />
                          </>
                        ) : null}
                        <label>
                          <span className="sr-only">Name</span>
                          <input
                            className="h-10 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            defaultValue={user.name || ""}
                            maxLength={120}
                            name="name"
                            placeholder="Name"
                            type="text"
                          />
                        </label>
                        <label>
                          <span className="sr-only">Role</span>
                          <select
                            className="h-10 w-full rounded-md border bg-white px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            defaultValue={user.role}
                            disabled={isCurrentUser}
                            name="role"
                          >
                            <option value="ADMIN">Admin</option>
                            <option value="ACCOUNTING">Accounting</option>
                            <option value="EDITOR">Editor</option>
                            <option value="USER">User</option>
                          </select>
                        </label>
                        <label>
                          <span className="sr-only">Status</span>
                          <select
                            className="h-10 w-full rounded-md border bg-white px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            defaultValue={user.status}
                            disabled={isCurrentUser}
                            name="status"
                          >
                            <option value="ACTIVE">Active</option>
                            <option value="DISABLED">Disabled</option>
                          </select>
                        </label>
                        <Button size="sm" type="submit" variant="outline">
                          <Save className="h-4 w-4" />
                          Save
                        </Button>
                      </form>

                      <div className="flex justify-end">
                        {isCurrentUser ? (
                          <Button disabled size="sm" type="button" variant="outline">
                            Current User
                          </Button>
                        ) : (
                          <DeleteConfirmButton
                            action={deleteDashboardUserAction}
                            description={`This will permanently remove ${user.email} and revoke their dashboard sessions.`}
                            id={user.id}
                            itemName={user.email}
                            title="Delete user?"
                          />
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value
}: {
  icon: typeof Users;
  label: string;
  value: number;
}) {
  return (
    <Card className="shadow-none">
      <CardContent className="flex items-center gap-4 p-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-blue text-white">
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs font-black uppercase text-muted-foreground">
            {label}
          </p>
          <p className="text-2xl font-black">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function formatRole(value: string) {
  const roles: Record<string, string> = {
    ADMIN: "Admin",
    ACCOUNTING: "Accounting",
    EDITOR: "Editor",
    USER: "User"
  };

  return roles[value] || "User";
}

function formatStatus(value: string) {
  return value === "ACTIVE" ? "Active" : "Disabled";
}

function roleClass(value: string) {
  const roles: Record<string, string> = {
    ADMIN: "bg-blue-100 text-brand-blue",
    ACCOUNTING: "bg-emerald-100 text-emerald-700",
    EDITOR: "bg-violet-100 text-violet-700",
    USER: "bg-slate-100 text-slate-700"
  };

  return roles[value] || roles.USER;
}

function statusClass(value: string) {
  return value === "ACTIVE"
    ? "bg-green-100 text-green-700"
    : "bg-red-100 text-red-700";
}

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC"
  }).format(date);
}
