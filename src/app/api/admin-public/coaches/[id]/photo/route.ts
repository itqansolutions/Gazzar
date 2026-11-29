import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/route-guard";
import { validateImageMagicBytes } from "@/lib/storage";

export const dynamic = "force-dynamic";

const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = await requireAuth(req, [UserRole.ADMIN, UserRole.HEAD_COACH]);
    if (!auth.ok) return auth.response;

    const coach = await prisma.coachProfile.findUnique({ where: { id: params.id }, select: { id: true } });
    if (!coach) return NextResponse.json({ success: false, error: "Coach not found" }, { status: 404 });

    const form = await req.formData();
    const file = form.get("file");
    if (!file || typeof file === "string" || !(file instanceof Blob)) {
      return NextResponse.json({ success: false, error: "Image file is required" }, { status: 400 });
    }
    if (file.size > MAX_BYTES) return NextResponse.json({ success: false, error: "Image exceeds 5MB" }, { status: 413 });
    const buf = Buffer.from(await file.arrayBuffer());
    const magic = validateImageMagicBytes(buf);
    if (!magic.valid || !magic.mimeType) {
      return NextResponse.json({ success: false, error: "Only JPEG, PNG or WEBP images" }, { status: 415 });
    }
    const now = new Date();
    const photoData = `data:${magic.mimeType};base64,${buf.toString("base64")}`;
    const saved = await prisma.publicCoachProfile.upsert({
      where: { coachProfileId: coach.id },
      update: { photoData, photoUpdatedAt: now },
      create: { coachProfileId: coach.id, isPublic: false, photoData, photoUpdatedAt: now },
      select: { id: true, photoUpdatedAt: true }
    });
    return NextResponse.json({ success: true, data: saved }, { status: 201 });
  } catch (error: any) {
    console.error("[POST coaches/[id]/photo] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = await requireAuth(req, [UserRole.ADMIN, UserRole.HEAD_COACH]);
    if (!auth.ok) return auth.response;
    await prisma.publicCoachProfile.updateMany({
      where: { coachProfileId: params.id },
      data: { photoData: null, photoUpdatedAt: null }
    });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[DELETE coaches/[id]/photo] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
