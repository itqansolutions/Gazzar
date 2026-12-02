import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/route-guard";

export const dynamic = "force-dynamic";

const SLOTS = ["hero_bg", "about_image"];
const MAX_BYTES = 4 * 1024 * 1024;

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAuth(req, [UserRole.ADMIN, UserRole.HEAD_COACH]);
    if (!auth.ok) return auth.response;
    const { slot, dataUrl } = await req.json();
    if (!SLOTS.includes(slot)) {
      return NextResponse.json({ success: false, error: "Invalid image slot" }, { status: 400 });
    }
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ""));
    if (!m) {
      return NextResponse.json({ success: false, error: "Image must be JPEG, PNG or WebP" }, { status: 400 });
    }
    if (Buffer.byteLength(m[2], "base64") > MAX_BYTES) {
      return NextResponse.json({ success: false, error: "Image is too large (max 4MB)" }, { status: 413 });
    }
    const v = String(Date.now());
    await prisma.academySetting.upsert({
      where: { key: `${slot}_data` },
      update: { value: String(dataUrl) },
      create: { key: `${slot}_data`, value: String(dataUrl) }
    });
    await prisma.academySetting.upsert({
      where: { key: `${slot}_v` },
      update: { value: v },
      create: { key: `${slot}_v`, value: v }
    });
    return NextResponse.json({ success: true, data: { version: v } });
  } catch (error: any) {
    console.error("[PUT /api/admin-public/site-image] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAuth(req, [UserRole.ADMIN, UserRole.HEAD_COACH]);
    if (!auth.ok) return auth.response;
    const slot = new URL(req.url).searchParams.get("slot") || "";
    if (!SLOTS.includes(slot)) {
      return NextResponse.json({ success: false, error: "Invalid image slot" }, { status: 400 });
    }
    await prisma.academySetting.deleteMany({ where: { key: { in: [`${slot}_data`, `${slot}_v`] } } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[DELETE /api/admin-public/site-image] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
