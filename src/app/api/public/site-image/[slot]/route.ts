import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

const SLOTS = ["hero_bg", "about_image"];

export async function GET(_req: NextRequest, { params }: { params: { slot: string } }) {
  if (!SLOTS.includes(params.slot)) return new NextResponse("Not found", { status: 404 });
  const row = await prisma.academySetting.findUnique({ where: { key: `${params.slot}_data` } });
  const m = row && /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(row.value);
  if (!m) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(Buffer.from(m[2], "base64"), {
    headers: {
      "Content-Type": m[1],
      // URL carries ?v=<version>, so it is safe to cache; a new upload changes v.
      "Cache-Control": "public, max-age=31536000, immutable"
    }
  });
}
