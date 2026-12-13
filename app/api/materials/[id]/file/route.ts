import fs from "node:fs/promises";
import path from "node:path";
import { getCurrentUser } from "@/lib/auth";
import { one } from "@/lib/db";
import type { Material } from "@/lib/types";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const current = await getCurrentUser();
  if (!current) return new Response("Unauthorized", { status: 401 });
  const { id } = await params;
  const material = one<Material>("SELECT * FROM materials WHERE id = ? AND user_id = ?", id, current.user.id);
  if (!material || !material.filename) return new Response("Not found", { status: 404 });

  const uploadDir = path.join(process.env.STUDYVERSE_DATA_DIR || path.join(process.cwd(), "data"), "uploads");
  const filePath = path.join(uploadDir, path.basename(material.filename));
  try {
    const buffer = await fs.readFile(filePath);
    const safeName = material.filename.replace(/[^a-z0-9._-]/gi, "_");
    return new Response(new Uint8Array(buffer), {
      headers: {
        "content-type": material.mime || "application/octet-stream",
        "content-disposition": `inline; filename="${safeName}"`,
        "cache-control": "private, no-store",
      },
    });
  } catch {
    return new Response("File missing from storage", { status: 404 });
  }
}
