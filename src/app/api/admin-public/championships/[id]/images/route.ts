import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/route-guard";
import { validateImageMagicBytes } from "@/lib/storage";
import { servedImageUrls } from "@/lib/championship-images";

export const dynamic = "force-dynamic";

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_IMAGES = 12;

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = await requireAuth(req, [UserRole.ADMIN, UserRole.HEAD_COACH]);
    if (!auth.ok) return auth.response;

    const champ = await prisma.championship.findUnique({ where: { id: params.id } });
    if (!champ) return NextResponse.json({ success: false, error: "Championship not found" }, { status: 404 });
    if (champ.imageUrls.length >= MAX_IMAGES) {
      return NextResponse.json({ success: false, error: `Maximum ${MAX_IMAGES} images` }, { status: 400 });
    }

    const form = await req.formData();
    const file = form.get("file");
    if (!file || typeof file === "string" || !(file instanceof Blob)) {
      return NextResponse.json({ success: false, error: "Image file is required" }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ success: false, error: "Image exceeds 5MB" }, { status: 413 });
    }
    const buf = Buffer.from(await file.arrayBuffer());
    const magic = validateImageMagicBytes(buf);
    if (!magic.valid || !magic.mimeType) {
      return NextResponse.json({ success: false, error: "Only JPEG, PNG or WEBP images" }, { status: 415 });
    }
    const dataUrl = `data:${magic.mimeType};base64,${buf.toString("base64")}`;
    const updated = await prisma.championship.update({
      where: { id: params.id },
      data: { imageUrls: [...champ.imageUrls, dataUrl] }
    });
    return NextResponse.json(
      { success: true, data: { id: updated.id, imageUrls: servedImageUrls(updated.id, updated.imageUrls) } },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("[POST championships/[id]/images] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// Remove one image by its position: DELETE ?index=N
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = await requireAuth(req, [UserRole.ADMIN, UserRole.HEAD_COACH]);
    if (!auth.ok) return auth.response;

    const index = Number(new URL(req.url).searchParams.get("index"));
    const champ = await prisma.championship.findUnique({ where: { id: params.id } });
    if (!champ) return NextResponse.json({ success: false, error: "Championship not found" }, { status: 404 });
    if (!Number.isInteger(index) || index < 0 || index >= champ.imageUrls.length) {
      return NextResponse.json({ success: false, error: "Invalid image index" }, { status: 400 });
    }
    const next = champ.imageUrls.filter((_, i) => i !== index);
    const updated = await prisma.championship.update({ where: { id: params.id }, data: { imageUrls: next } });
    return NextResponse.json({
      success: true,
      data: { id: updated.id, imageUrls: servedImageUrls(updated.id, updated.imageUrls) }
    });
  } catch (error: any) {
    console.error("[DELETE championships/[id]/images] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
