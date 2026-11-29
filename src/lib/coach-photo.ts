// Public coach photos are stored in PublicCoachProfile.photoData (data URL) and served by URL.
export function coachPhotoUrl(coachProfileId: string, photoUpdatedAt?: Date | string | null): string | null {
  if (!photoUpdatedAt) return null;
  return `/api/public/coaches/${coachProfileId}/photo?v=${new Date(photoUpdatedAt).getTime()}`;
}
