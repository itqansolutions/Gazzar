// Championship images uploaded by the admin are stored as data URLs inside
// Championship.imageUrls (no schema change, survives Railway redeploys).
// Anything sent to browsers lists is mapped to a small served URL instead.
export function isDataImage(u: string): boolean {
  return typeof u === "string" && u.startsWith("data:image/");
}

export function servedImageUrls(id: string, urls: string[] | null | undefined): string[] {
  return (urls || []).map((u, i) => (isDataImage(u) ? `/api/public/championships/${id}/image/${i}` : u));
}

export function withServedImages<T extends { id: string; imageUrls?: string[] | null }>(c: T): T {
  return { ...c, imageUrls: servedImageUrls(c.id, c.imageUrls) };
}
