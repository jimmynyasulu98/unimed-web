import type { Metadata } from "next";
import Link from "next/link";
import {
  Archive,
  ArrowLeft,
  CheckCircle2,
  Inbox,
  type LucideIcon,
  Mail,
  MailPlus,
  MessageSquareText,
  Plus,
  ShieldAlert,
} from "lucide-react";
import {
  addContactNotificationRecipientAction,
  deleteContactNotificationRecipientAction,
  deleteContactSubmissionAction,
  updateContactSubmissionStatusAction
} from "@/app/dashboard/contacts/actions";
import { DeleteConfirmButton } from "@/components/delete-confirm-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Contact Messages | UNIMED CMS",
  description: "Review messages submitted through the UNIMED contact form.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function DashboardContactsPage() {
  await requireDashboardUser();

  const [messages, counts, notificationRecipients] = await Promise.all([
    prisma.contactSubmission.findMany({
      orderBy: {
        createdAt: "desc"
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        subject: true,
        message: true,
        status: true,
        ipAddress: true,
        userAgent: true,
        createdAt: true
      }
    }),
    prisma.contactSubmission.groupBy({
      by: ["status"],
      _count: {
        _all: true
      }
    }),
    prisma.contactNotificationRecipient.findMany({
      orderBy: {
        email: "asc"
      },
      select: {
        id: true,
        email: true,
        createdAt: true
      }
    })
  ]);

  const countMap = new Map(
    counts.map((item) => [item.status, item._count._all])
  );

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
            <Link href="/contact">
              <Mail className="h-4 w-4" />
              Public Contact Page
            </Link>
          </Button>
        </div>

        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatusCard
            count={countMap.get("NEW") || 0}
            icon={Inbox}
            label="New"
            tone="blue"
          />
          <StatusCard
            count={countMap.get("REVIEWED") || 0}
            icon={CheckCircle2}
            label="Reviewed"
            tone="green"
          />
          <StatusCard
            count={countMap.get("ARCHIVED") || 0}
            icon={Archive}
            label="Archived"
            tone="slate"
          />
          <StatusCard
            count={countMap.get("SPAM") || 0}
            icon={ShieldAlert}
            label="Spam"
            tone="red"
          />
        </section>

        <Card className="shadow-soft">
          <CardContent className="p-5 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
                  UNIMED CMS
                </p>
                <h1 className="mt-2 text-3xl font-black">Contact Messages</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Review enquiries submitted through the public contact form.
                  Email notifications may fail if SMTP is not configured, but
                  messages remain stored here.
                </p>
              </div>
              <div className="rounded-md bg-secondary px-4 py-3 text-right">
                <p className="text-xs font-black uppercase text-muted-foreground">
                  Total
                </p>
                <p className="text-2xl font-black">{messages.length}</p>
              </div>
            </div>

            <section className="mt-5 rounded-md border bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-brand-blue">
                    <MailPlus className="h-5 w-5" />
                    <h2 className="text-lg font-black">
                      Contact Email Copies
                    </h2>
                  </div>
                  <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
                    Add email addresses that should receive a copy of every
                    message submitted through the contact form.
                  </p>
                </div>
                <span className="rounded-md bg-secondary px-3 py-2 text-xs font-black text-brand-navy">
                  {notificationRecipients.length} configured
                </span>
              </div>

              <form
                action={addContactNotificationRecipientAction}
                className="mt-4 flex flex-col gap-3 sm:flex-row"
              >
                <label className="flex-1">
                  <span className="sr-only">Copy recipient email address</span>
                  <input
                    autoComplete="email"
                    className="h-11 w-full rounded-md border px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    inputMode="email"
                    maxLength={160}
                    name="email"
                    placeholder="recipient@example.com"
                    required
                    type="email"
                  />
                </label>
                <Button type="submit" variant="gold">
                  <Plus className="h-4 w-4" />
                  Add Email
                </Button>
              </form>

              <div className="mt-4 grid gap-2">
                {notificationRecipients.map((recipient) => (
                  <div
                    className="flex flex-wrap items-center justify-between gap-3 rounded-md border bg-secondary/40 px-3 py-2"
                    key={recipient.id}
                  >
                    <div>
                      <p className="text-sm font-black text-brand-navy">
                        {recipient.email}
                      </p>
                      <p className="text-xs font-semibold text-muted-foreground">
                        Added {formatDateTime(recipient.createdAt)}
                      </p>
                    </div>
                    <DeleteConfirmButton
                      action={deleteContactNotificationRecipientAction}
                      description="This email address will stop receiving copies of contact form messages."
                      id={recipient.id}
                      itemName={recipient.email}
                      title="Remove copy recipient?"
                    />
                  </div>
                ))}
              </div>

              {notificationRecipients.length === 0 ? (
                <div className="mt-4 rounded-md border border-dashed bg-secondary/30 p-4 text-sm font-semibold text-muted-foreground">
                  No dashboard copy recipients have been added yet.
                </div>
              ) : null}
            </section>

            <div className="mt-5 grid gap-3">
              {messages.map((message) => {
                const name = `${message.firstName} ${message.lastName}`.trim();

                return (
                  <article
                    className="grid gap-4 rounded-md border bg-white p-4 xl:grid-cols-[1fr_auto]"
                    key={message.id}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded px-2.5 py-1 text-[11px] font-black ${statusClass(message.status)}`}>
                          {mapContactStatus(message.status)}
                        </span>
                        <span className="text-xs font-semibold text-muted-foreground">
                          {formatDateTime(message.createdAt)}
                        </span>
                        {message.ipAddress ? (
                          <span className="text-xs font-semibold text-muted-foreground">
                            IP {message.ipAddress}
                          </span>
                        ) : null}
                      </div>

                      <h2 className="mt-3 text-lg font-black leading-6">
                        {message.subject}
                      </h2>
                      <p className="mt-1 text-sm font-bold text-brand-blue">
                        {name} &lt;{message.email}&gt;
                      </p>
                      <p className="mt-3 whitespace-pre-line text-sm leading-6 text-brand-ink">
                        {message.message}
                      </p>
                      {message.userAgent ? (
                        <p className="mt-3 break-all text-[11px] font-medium text-muted-foreground">
                          {message.userAgent}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 xl:max-w-48 xl:justify-end">
                      <Button asChild size="sm" variant="gold">
                        <a href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}>
                          <Mail className="h-4 w-4" />
                          Reply
                        </a>
                      </Button>
                      <StatusButton
                        id={message.id}
                        label="Reviewed"
                        status="REVIEWED"
                      />
                      <StatusButton
                        id={message.id}
                        label="Archive"
                        status="ARCHIVED"
                      />
                      <StatusButton
                        id={message.id}
                        label="Spam"
                        status="SPAM"
                      />
                      <DeleteConfirmButton
                        action={deleteContactSubmissionAction}
                        description={`This will permanently delete the message from ${name || message.email}.`}
                        id={message.id}
                        itemName={message.subject}
                        title="Delete message?"
                      />
                    </div>
                  </article>
                );
              })}
            </div>

            {messages.length === 0 ? (
              <div className="mt-6 rounded-md border bg-white p-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-brand-blue">
                  <MessageSquareText className="h-7 w-7" />
                </div>
                <p className="mt-4 text-lg font-black">No messages yet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Contact form submissions will appear here.
                </p>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

function StatusButton({
  id,
  label,
  status
}: {
  id: string;
  label: string;
  status: "REVIEWED" | "ARCHIVED" | "SPAM";
}) {
  return (
    <form action={updateContactSubmissionStatusAction}>
      <input name="id" type="hidden" value={id} />
      <input name="status" type="hidden" value={status} />
      <Button size="sm" type="submit" variant="outline">
        {status === "REVIEWED" ? <CheckCircle2 className="h-4 w-4" /> : null}
        {status === "ARCHIVED" ? <Archive className="h-4 w-4" /> : null}
        {status === "SPAM" ? <ShieldAlert className="h-4 w-4" /> : null}
        {label}
      </Button>
    </form>
  );
}

function StatusCard({
  count,
  icon: Icon,
  label,
  tone
}: {
  count: number;
  icon: LucideIcon;
  label: string;
  tone: "blue" | "green" | "red" | "slate";
}) {
  const tones = {
    blue: "bg-blue-100 text-brand-blue",
    green: "bg-green-100 text-green-700",
    red: "bg-red-100 text-red-700",
    slate: "bg-slate-100 text-slate-700"
  };

  return (
    <Card className="shadow-none">
      <CardContent className="flex items-center gap-4 p-4">
        <div className={`flex h-12 w-12 items-center justify-center rounded-full ${tones[tone]}`}>
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs font-black uppercase text-muted-foreground">
            {label}
          </p>
          <p className="text-2xl font-black">{count}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function mapContactStatus(value: string) {
  const statuses: Record<string, string> = {
    NEW: "New",
    REVIEWED: "Reviewed",
    ARCHIVED: "Archived",
    SPAM: "Spam"
  };

  return statuses[value] || "New";
}

function statusClass(value: string) {
  const statuses: Record<string, string> = {
    NEW: "bg-blue-100 text-brand-blue",
    REVIEWED: "bg-green-100 text-green-700",
    ARCHIVED: "bg-slate-100 text-slate-700",
    SPAM: "bg-red-100 text-red-700"
  };

  return statuses[value] || statuses.NEW;
}

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC"
  }).format(date);
}
