import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/route-guard";

export const dynamic = "force-dynamic";
const MAX_BYTES = 4 * 1024 * 1024;

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = await requireAuth(req, [UserRole.ADMIN, UserRole.HEAD_COACH]);
    if (!auth.ok) return auth.response;
    const { dataUrl } = await req.json();
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ""));
    if (!m) return NextResponse.json({ success: false, error: "Image must be JPEG, PNG or WebP" }, { status: 400 });
    if (Buffer.byteLength(m[2], "base64") > MAX_BYTES) {
      return NextResponse.json({ success: false, error: "Image is too large (max 4MB)" }, { status: 413 });
    }
    const exists = await prisma.sport.findUnique({ where: { id: params.id }, select: { id: true } });
    if (!exists) return NextResponse.json({ success: false, error: "Sport not found" }, { status: 404 });
    const key = `sports_img_${params.id}_data`;
    await prisma.academySetting.upsert({
      where: { key },
      update: { value: String(dataUrl) },
      create: { key, value: String(dataUrl) }
    });
    const updated = await prisma.sport.update({
      where: { id: params.id },
      data: { imageUrl: `/api/public/sports/${params.id}/image?v=${Date.now()}` }
    });
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    console.error("[PUT sports image] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
