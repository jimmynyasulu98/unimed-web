import { notFound } from "next/navigation";
import {
  createUploadFolderZip,
  isUploadCategory
} from "@/lib/local-storage";
import { requireDashboardUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

type ExportRouteContext = {
  params: Promise<{
    category: string;
  }>;
};

export async function GET(_request: Request, context: ExportRouteContext) {
  await requireDashboardUser();

  const { category } = await context.params;

  if (!isUploadCategory(category)) {
    notFound();
  }

  const zip = await createUploadFolderZip(category);

  return new Response(new Uint8Array(zip), {
    headers: {
      "Content-Disposition": `attachment; filename="unimed-${category}-uploads.zip"`,
      "Content-Type": "application/zip",
      "Cache-Control": "no-store"
    }
  });
}
