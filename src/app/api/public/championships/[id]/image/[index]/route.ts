import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isDataImage } from "@/lib/championship-images";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string; index: string } }
) {
  const champ = await prisma.championship.findUnique({
    where: { id: params.id },
    select: { imageUrls: true, isPublished: true }
  });
  const idx = Number(params.index);
  const u = champ?.imageUrls?.[idx];
  if (!champ || !u || !isDataImage(u)) return new NextResponse("Not found", { status: 404 });
  const m = /^data:(image\/[a-z+]+);base64,([\s\S]*)$/.exec(u);
  if (!m) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(Buffer.from(m[2], "base64"), {
    headers: { "Content-Type": m[1], "Cache-Control": "public, max-age=300" }
  });
}
