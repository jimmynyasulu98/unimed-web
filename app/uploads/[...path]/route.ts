import { notFound } from "next/navigation";
import pathModule from "path";
import { readUploadFile } from "@/lib/local-storage";

export const dynamic = "force-dynamic";

type UploadRouteContext = {
  params: Promise<{
    path: string[];
  }>;
};

export async function GET(_request: Request, context: UploadRouteContext) {
  const { path } = await context.params;

  try {
    const file = await readUploadFile(path.join("/"));
    const fileName = sanitizeHeaderFileName(
      pathModule.basename(path[path.length - 1] || "download")
    );

    return new Response(new Uint8Array(file.data), {
      headers: {
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Disposition": `inline; filename="${fileName}"`,
        "Content-Security-Policy":
          "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'none'; script-src 'none'; sandbox",
        "Content-Type": file.mimeType,
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch {
    notFound();
  }
}

function sanitizeHeaderFileName(value: string) {
  return value.replace(/["\r\n]/g, "_");
}
