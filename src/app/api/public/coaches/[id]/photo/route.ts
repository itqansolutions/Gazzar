import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const p = await prisma.publicCoachProfile.findUnique({
    where: { coachProfileId: params.id },
    select: { photoData: true, isPublic: true }
  });
  const m = p?.photoData ? /^data:(image\/[a-z+]+);base64,([\s\S]*)$/.exec(p.photoData) : null;
  if (!p || !p.isPublic || !m) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(Buffer.from(m[2], "base64"), {
    headers: { "Content-Type": m[1], "Cache-Control": "public, max-age=300" }
  });
}
