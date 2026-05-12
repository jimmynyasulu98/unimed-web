import { notFound } from "next/navigation";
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

    return new Response(new Uint8Array(file.data), {
      headers: {
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Type": file.mimeType
      }
    });
  } catch {
    notFound();
  }
}
