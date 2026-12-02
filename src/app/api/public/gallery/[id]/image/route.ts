import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const row = await prisma.academySetting.findUnique({ where: { key: `gallery_img_${params.id}_data` } });
  const m = row && /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(row.value);
  if (!m) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(Buffer.from(m[2], "base64"), {
    headers: { "Content-Type": m[1], "Cache-Control": "public, max-age=31536000, immutable" }
  });
}
