import { coachPhotoUrl } from "@/lib/coach-photo";
import { withServedImages } from "@/lib/championship-images";
import prisma from "@/lib/prisma";
import {
  PublicNavbar,
  HeroSection,
  AboutSection,
  SportsSection,
  ChampionshipsSection,
  CoachesSection,
  PackagesSection,
  OffersSection,
  FooterSection,
  FloatingWhatsApp,
  OfferPopup,
  GallerySection
} from "@/components/public";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Public site is always shown (logged-in users see it too; the navbar shows a Dashboard button instead of Login).

  // 2. Fetch Public Academy Data Directly (Fast Server Side Rendering)
  let settingsDict: Record<string, string> = {
    whatsapp_number: "+201000000000",
    academy_name: "GX Fitness Academy",
    academy_tagline: "Train Hard. Live Strong.",
    academy_description:
      "A premier athletic training academy built for athletic excellence, strength mastery, and life-changing physical transformation.",
    years_experience: "10+",
    athletes_trained: "1,500+",
    sports_offered: "8+",
    email: "info@gxfitness.academy",
    location: "New Cairo, Cairo, Egypt",
    instagram_url: "https://instagram.com/gxfitnessacademy",
    facebook_url: "https://facebook.com/gxfitnessacademy",
    tiktok_url: "https://tiktok.com/@gxfitnessacademy"
  };

  let sports: any[] = [];
  let coaches: any[] = [];
  let packages: any[] = [];
  let championships: any[] = [];
  let offers: any[] = [];
  let galleryPhotos: any[] = [];

  try {
    const [
      dbSettings,
      dbSports,
      dbCoaches,
      dbPackages,
      dbChampionships,
      dbOffers,
      dbGallery
    ] = await Promise.all([
      prisma.academySetting.findMany({ where: { NOT: { key: { endsWith: "_data" } } } }),
      prisma.sport.findMany({
        where: { isActive: true },
        select: {
          id: true,
          nameEn: true,
          nameAr: true,
          icon: true,
          imageUrl: true,
          descriptionEn: true,
          descriptionAr: true,
          categories: true
        },
        orderBy: { nameEn: "asc" }
      }),
      prisma.coachProfile.findMany({
        where: {
          publicProfile: {
            isPublic: true
          }
        },
        select: {
          id: true,
          specialties: true,
          bio: true,
          yearsOfExperience: true,
          user: {
            select: {
              name: true,
              avatar: true
            }
          },
          publicProfile: {
            select: {
              publicTitle: true,
              publicBio: true,
              displayOrder: true,
              photoUpdatedAt: true
            }
          }
        },
        orderBy: {
          publicProfile: {
            displayOrder: "asc"
          }
        }
      }),
      prisma.publicPackage.findMany({
        where: { isActive: true },
        orderBy: { displayOrder: "asc" }
      }),
      prisma.championship.findMany({
        where: { isPublished: true },
        orderBy: [
          { isFeatured: "desc" },
          { displayOrder: "asc" },
          { year: "desc" }
        ]
      }),
      prisma.publicOffer.findMany({
        where: {
          isActive: true,
          startDate: { lte: new Date() },
          endDate: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
        },
        include: {
          package: {
            select: {
              id: true,
              nameEn: true,
              price: true,
              currency: true
            }
          }
        },
        orderBy: [{ priority: "desc" }, { endDate: "asc" }]
      }),
      prisma.galleryImage.findMany({
        where: { isActive: true },
        select: { id: true, imageUrl: true, caption: true, category: true },
        orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }]
      })
    ]);

    for (const s of dbSettings) {
      settingsDict[s.key] = s.value;
    }

    sports = dbSports;
    galleryPhotos = dbGallery;
    coaches = dbCoaches.map((c) => ({
      id: c.id,
      name: c.user.name,
      avatar: coachPhotoUrl(c.id, c.publicProfile?.photoUpdatedAt) || c.user.avatar || "/coach_abdullah_portrait.png",
      title: c.publicProfile?.publicTitle || (c.specialties?.[0] ? `Head Coach — ${c.specialties[0]}` : "Elite Coach"),
      bio: c.publicProfile?.publicBio || c.bio,
      specialties: c.specialties || [],
      yearsOfExperience: c.yearsOfExperience || 0
    }));
    packages = dbPackages;
    championships = dbChampionships.map((ch) => ({
      ...withServedImages(ch),
      date: ch.date ? ch.date.toISOString() : null
    }));
    offers = dbOffers.map((o) => ({
      ...o,
      startDate: o.startDate.toISOString(),
      endDate: o.endDate.toISOString(),
      imageUpdatedAt: o.imageUpdatedAt ? o.imageUpdatedAt.toISOString() : null,
      createdAt: undefined,
      updatedAt: undefined
    }));
  } catch (error) {
    console.error("[HomePage] Error loading data from PostgreSQL:", error);
  }

  let homeStats: { value: string; label: string }[] = [];
  try {
    const parsed = JSON.parse(settingsDict.home_stats || "[]");
    if (Array.isArray(parsed)) {
      homeStats = parsed
        .map((x: any) => ({ value: String(x?.value ?? "").trim(), label: String(x?.label ?? "").trim() }))
        .filter((x) => x.value || x.label)
        .slice(0, 6);
    }
  } catch {
    homeStats = [];
  }

  return (
    <div className="min-h-screen bg-[#09090f] text-white selection:bg-red-600 selection:text-white">
      <div className="pub">
      {/* 1. Header Navigation */}
      <PublicNavbar whatsappNumber={settingsDict.whatsapp_number} />

      {/* 2. Hero Section */}
      <HeroSection
        academyName={settingsDict.academy_name}
        tagline={settingsDict.academy_tagline}
        description={settingsDict.academy_description}
        whatsappNumber={settingsDict.whatsapp_number}
        titleMain={settingsDict.hero_title_main}
        titleHighlight={settingsDict.hero_title_highlight}
        ctaPrimary={settingsDict.hero_cta_primary}
        ctaWhatsapp={settingsDict.hero_cta_whatsapp}
        backgroundUrl={settingsDict.hero_bg_v ? `/api/public/site-image/hero_bg?v=${settingsDict.hero_bg_v}` : undefined}
        stats={homeStats}
      />

      {/* 3. About & Philosophy */}
      <AboutSection
        academyName={settingsDict.academy_name}
        description={settingsDict.academy_description}
        stats={homeStats}
        imageUrl={settingsDict.about_image_v ? `/api/public/site-image/about_image?v=${settingsDict.about_image_v}` : undefined}
        cardKicker={settingsDict.about_card_kicker}
        cardTitle={settingsDict.about_card_title}
        badge={settingsDict.about_badge}
        headingMain={settingsDict.about_heading_main}
        headingHighlight={settingsDict.about_heading_highlight}
      />

      {/* 4. Sports & Disciplines */}
      <SportsSection
        initialSports={sports}
        whatsappNumber={settingsDict.whatsapp_number}
      />

      {/* 5. Championships & Achievements */}
      <ChampionshipsSection initialChampionships={championships} />

      <GallerySection photos={galleryPhotos} />

      {/* 6. Elite Coaching Staff */}
      <CoachesSection
        initialCoaches={coaches}
        whatsappNumber={settingsDict.whatsapp_number}
      />

      {/* 7. Membership Packages & Rates */}
      <PackagesSection
        initialPackages={packages}
        whatsappNumber={settingsDict.whatsapp_number}
      />

      {/* 8. Promotional Offers (conditionally renders if active) */}
      <OffersSection
        initialOffers={offers}
        whatsappNumber={settingsDict.whatsapp_number}
      />

      </div>

      {/* 9. Academy Footer */}
      <FooterSection
        academyName={settingsDict.academy_name}
        tagline={settingsDict.academy_tagline}
        whatsappNumber={settingsDict.whatsapp_number}
        email={settingsDict.email}
        location={settingsDict.location}
        instagramUrl={settingsDict.instagram_url}
        facebookUrl={settingsDict.facebook_url}
        tiktokUrl={settingsDict.tiktok_url}
      />

      {/* 10. Sticky WhatsApp Conversion Action */}
      <FloatingWhatsApp whatsappNumber={settingsDict.whatsapp_number} />
      <OfferPopup
        offers={offers as any}
        whatsappNumber={settingsDict.whatsapp_number}
        style={settingsDict.offer_popup_style || "modal"}
        hours={Number(settingsDict.offer_popup_hours) || 24}
      />
    </div>
  );
}