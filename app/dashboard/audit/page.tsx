import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  FileClock,
  ShieldCheck,
  UserCog
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireAuditUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Audit Log | UNIMED CMS",
  description: "Review UNIMED CMS user activity and content changes.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function DashboardAuditPage() {
  const currentUser = await requireAuditUser();
  const { logs, totalLogs, userActions } = await getAuditDashboardData();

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
          {currentUser.role === "ADMIN" ? (
            <Button asChild variant="gold">
              <Link href="/dashboard/users">
                <UserCog className="h-4 w-4" />
                Manage Users
              </Link>
            </Button>
          ) : null}
        </div>

        <section className="grid gap-3 md:grid-cols-3">
          <StatCard icon={FileClock} label="Total audit events" value={totalLogs} />
          <StatCard icon={UserCog} label="User events" value={userActions} />
          <StatCard
            icon={Clock}
            label="Showing latest"
            value={Math.min(logs.length, 200)}
          />
        </section>

        <Card className="shadow-soft">
          <CardContent className="p-5 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
                  UNIMED CMS
                </p>
                <h1 className="mt-2 text-3xl font-black">Audit Log</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Review dashboard activity, including who added, edited,
                  removed, or changed important records.
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-blue text-white">
                <ShieldCheck className="h-6 w-6" />
              </div>
            </div>

            <div className="mt-5 grid gap-3">
              {logs.map((log) => (
                <article
                  className="grid gap-3 rounded-md border bg-white p-4 md:grid-cols-[160px_1fr]"
                  key={log.id}
                >
                  <div>
                    <span className={`rounded px-2.5 py-1 text-[11px] font-black ${actionClass(log.action)}`}>
                      {formatAction(log.action)}
                    </span>
                    <p className="mt-3 text-xs font-semibold text-muted-foreground">
                      {formatDateTime(log.createdAt)}
                    </p>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-black text-brand-navy">
                        {log.actorName || log.actorEmail || "Deleted user"}
                      </p>
                      {log.actorEmail ? (
                        <span className="text-xs font-semibold text-muted-foreground">
                          {log.actorEmail}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm leading-6 text-brand-ink">
                      {log.summary}
                    </p>
                    <p className="mt-2 text-xs font-semibold text-muted-foreground">
                      {log.entityType}
                      {log.entityLabel ? ` · ${log.entityLabel}` : ""}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            {logs.length === 0 ? (
              <div className="mt-6 rounded-md border bg-white p-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-brand-blue">
                  <FileClock className="h-7 w-7" />
                </div>
                <p className="mt-4 text-lg font-black">No audit activity yet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Dashboard actions will appear here once users make changes.
                </p>
              </div>
            ) : null}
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
  icon: typeof FileClock;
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

function formatAction(value: string) {
  const actions: Record<string, string> = {
    CREATE: "Created",
    UPDATE: "Updated",
    DELETE: "Deleted",
    STATUS: "Status",
    LOGIN: "Login",
    PASSWORD: "Password"
  };

  return actions[value] || value;
}

function actionClass(value: string) {
  const actions: Record<string, string> = {
    CREATE: "bg-green-100 text-green-700",
    UPDATE: "bg-blue-100 text-brand-blue",
    DELETE: "bg-red-100 text-red-700",
    STATUS: "bg-violet-100 text-violet-700",
    LOGIN: "bg-slate-100 text-slate-700",
    PASSWORD: "bg-brand-gold/15 text-brand-gold"
  };

  return actions[value] || actions.UPDATE;
}

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC"
  }).format(date);
}

type AuditLogRow = {
  id: string;
  actorName: string | null;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityLabel: string | null;
  summary: string;
  createdAt: Date;
};

async function getAuditDashboardData() {
  if (prisma.auditLog) {
    const [logs, totalLogs, userActions] = await Promise.all([
      prisma.auditLog.findMany({
        orderBy: {
          createdAt: "desc"
        },
        take: 200,
        select: {
          id: true,
          actorName: true,
          actorEmail: true,
          action: true,
          entityType: true,
          entityLabel: true,
          summary: true,
          createdAt: true
        }
      }),
      prisma.auditLog.count(),
      prisma.auditLog.count({
        where: {
          entityType: "User"
        }
      })
    ]);

    return {
      logs,
      totalLogs,
      userActions
    };
  }

  const [logs, totalRows, userRows] = await Promise.all([
    prisma.$queryRaw<AuditLogRow[]>`
      SELECT
        id,
        actor_name AS "actorName",
        actor_email AS "actorEmail",
        action,
        entity_type AS "entityType",
        entity_label AS "entityLabel",
        summary,
        created_at AS "createdAt"
      FROM audit_logs
      ORDER BY created_at DESC
      LIMIT 200
    `,
    prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT COUNT(*)::bigint AS count
      FROM audit_logs
    `,
    prisma.$queryRaw<Array<{ count: bigint }>>`
      SELECT COUNT(*)::bigint AS count
      FROM audit_logs
      WHERE entity_type = 'User'
    `
  ]);

  return {
    logs,
    totalLogs: Number(totalRows[0]?.count || 0),
    userActions: Number(userRows[0]?.count || 0)
  };
}
