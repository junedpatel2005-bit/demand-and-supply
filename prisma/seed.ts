import {
  PrismaClient,
  Pillar,
  MarketSide,
  ListingStatus,
  ItemCondition,
  UsageFrequency,
  SkillLevel,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database with presentation data...");

  // Clear existing data safely
  await prisma.savedListing.deleteMany();
  await prisma.inquiry.deleteMany();
  await prisma.listingImage.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // 1. Create Users
  const passwordHash = await bcrypt.hash("palej123", 10);

  const admin = await prisma.user.create({
    data: {
      phone: "9876543210",
      name: "My Palej Admin",
      email: "admin@mypalej.com",
      passwordHash,
      role: "ADMIN",
      locality: "Station Road, Palej",
      businessName: "My Palej Portal",
      isVerified: true,
    },
  });

  const seller1 = await prisma.user.create({
    data: {
      phone: "9825123456",
      name: "Ahmed Cloth Store",
      email: "ahmed@clothstore.com",
      passwordHash,
      role: "USER",
      locality: "Bazaar, Palej",
      businessName: "Ahmed Men's & Ladies Wear",
      isVerified: true,
    },
  });

  const provider1 = await prisma.user.create({
    data: {
      phone: "9904987654",
      name: "Ramesh Electric & Service",
      email: "ramesh@service.com",
      passwordHash,
      role: "USER",
      locality: "GIDC, Palej",
      businessName: "Ramesh Services & Labour",
      isVerified: true,
    },
  });

  const resident1 = await prisma.user.create({
    data: {
      phone: "9723456789",
      name: "Irfan Patel",
      email: "irfan@gmail.com",
      passwordHash,
      role: "USER",
      locality: "National Highway 48, Palej",
      isVerified: true,
    },
  });

  // 2. Create Pillars and Categories from PPT
  // Slide 1: BUY, SELL, SERVICE, JOB SEEK, INFORMATION, OLD GOODS
  // Slide 2: BUY -> MENSWEAR, LADIES WEAR, DAILY USES, OFFER, HOME APPLIANCE
  // Slide 3: SELL -> OLD, NEW, EXCHANGE, INFORMATION, OFFER
  // Slide 4: SERVICES -> LABOUR SERVICE, UNSKILLED WORKER, SKILLED WORKER
  // Slide 5: HOME APPLIANCE -> DAILY USES, WEEKLY USES, YEARLY REQUIRED
  // Slide 6: INFORMATION -> JOB VACANCY, GARDENING INFORMATION, HOME APPLIANCE

  const rootGoods = await prisma.category.create({
    data: {
      name: "Goods & Appliances",
      slug: "goods",
      pillar: Pillar.GOODS,
      description: "Buy & Sell Menswear, Ladies wear, Daily Uses, and Home Appliances (New, Old, Exchange)",
      sortOrder: 1,
    },
  });

  const catMenswear = await prisma.category.create({
    data: {
      name: "Menswear",
      slug: "menswear",
      pillar: Pillar.GOODS,
      parentId: rootGoods.id,
      sortOrder: 1,
    },
  });

  const catLadieswear = await prisma.category.create({
    data: {
      name: "Ladies Wear",
      slug: "ladieswear",
      pillar: Pillar.GOODS,
      parentId: rootGoods.id,
      sortOrder: 2,
    },
  });

  const catDailyUses = await prisma.category.create({
    data: {
      name: "Daily Uses",
      slug: "daily-uses",
      pillar: Pillar.GOODS,
      parentId: rootGoods.id,
      sortOrder: 3,
    },
  });

  const catHomeAppliance = await prisma.category.create({
    data: {
      name: "Home Appliances",
      slug: "home-appliances",
      pillar: Pillar.GOODS,
      parentId: rootGoods.id,
      sortOrder: 4,
    },
  });

  const rootServices = await prisma.category.create({
    data: {
      name: "Services & Labour",
      slug: "services",
      pillar: Pillar.SERVICE,
      description: "Service Requirements, Labour Providers, Skilled & Unskilled Workers",
      sortOrder: 2,
    },
  });

  await prisma.category.create({
    data: {
      name: "Labour Service",
      slug: "labour-service",
      pillar: Pillar.SERVICE,
      parentId: rootServices.id,
      sortOrder: 1,
    },
  });

  const catSkilled = await prisma.category.create({
    data: {
      name: "Skilled Worker",
      slug: "skilled-worker",
      pillar: Pillar.SERVICE,
      parentId: rootServices.id,
      sortOrder: 2,
    },
  });

  const catUnskilled = await prisma.category.create({
    data: {
      name: "Unskilled Worker",
      slug: "unskilled-worker",
      pillar: Pillar.SERVICE,
      parentId: rootServices.id,
      sortOrder: 3,
    },
  });

  const rootJobs = await prisma.category.create({
    data: {
      name: "Jobs & Vacancy",
      slug: "jobs",
      pillar: Pillar.JOB,
      description: "Local Job Openings in Palej GIDC, Shops, and Companies",
      sortOrder: 3,
    },
  });

  const catJobVacancy = await prisma.category.create({
    data: {
      name: "Job Vacancy",
      slug: "job-vacancy",
      pillar: Pillar.JOB,
      parentId: rootJobs.id,
      sortOrder: 1,
    },
  });

  const rootInfo = await prisma.category.create({
    data: {
      name: "Information & Updates",
      slug: "information",
      pillar: Pillar.INFO,
      description: "Gardening guidance, farming notices, local announcements, community bulletin",
      sortOrder: 4,
    },
  });

  const catGardening = await prisma.category.create({
    data: {
      name: "Gardening & Farming Information",
      slug: "gardening-info",
      pillar: Pillar.INFO,
      parentId: rootInfo.id,
      sortOrder: 1,
    },
  });

  // 3. Create Sample Listings matching PPT slides
  const listings = [
    // Slide 2: BUY / SELL Menswear
    {
      title: "Festive Kurta Pajama & Formal Shirts Collection",
      slug: "festive-kurta-pajama-formal-shirts",
      description: "Brand new collection of men's festive kurtas, pathani suits, and formal cotton shirts available at wholesale and retail rates. Special discount on bulk orders.",
      side: MarketSide.SUPPLY,
      pillar: Pillar.GOODS,
      condition: ItemCondition.NEW,
      frequency: UsageFrequency.ONE_TIME,
      isOffer: true,
      isNewArrival: true,
      price: 650,
      priceUnit: "piece",
      locality: "Station Road, Palej",
      contactPhone: "9825123456",
      status: ListingStatus.ACTIVE,
      userId: seller1.id,
      categoryId: catMenswear.id,
      imageUrl: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&auto=format&fit=crop&q=80",
    },
    // Slide 2: Ladies Wear Offer
    {
      title: "Designer Cotton Dupatta Suits & Embroidered Kurtis",
      slug: "designer-cotton-dupatta-suits-kurtis",
      description: "New seasonal arrivals of pure cotton printed ladies suits and designer kurtis. Special clearance offer available this week.",
      side: MarketSide.SUPPLY,
      pillar: Pillar.GOODS,
      condition: ItemCondition.NEW,
      frequency: UsageFrequency.DAILY,
      isOffer: true,
      isNewArrival: true,
      price: 499,
      priceUnit: "set",
      locality: "Main Bazaar, Palej",
      contactPhone: "9825123456",
      status: ListingStatus.ACTIVE,
      userId: seller1.id,
      categoryId: catLadieswear.id,
      imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&auto=format&fit=crop&q=80",
    },
    // Slide 3 & 5: Home Appliance (OLD / Second-hand & Exchange)
    {
      title: "Single Door Whirlpool Refrigerator 190L (Good Condition)",
      slug: "whirlpool-refrigerator-190l-palej",
      description: "Used 190 Litre 3-star refrigerator in excellent working condition. Urgent sale due to relocation. Ready for cash or exchange with larger double door fridge.",
      side: MarketSide.SUPPLY,
      pillar: Pillar.GOODS,
      condition: ItemCondition.EXCHANGE,
      frequency: UsageFrequency.DAILY,
      isOffer: false,
      isNewArrival: false,
      price: 5200,
      priceUnit: "total",
      locality: "Near Railway Station, Palej",
      contactPhone: "9723456789",
      status: ListingStatus.ACTIVE,
      userId: resident1.id,
      categoryId: catHomeAppliance.id,
      imageUrl: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=600&auto=format&fit=crop&q=80",
    },
    // Slide 5: Home Appliance (Daily / Weekly / Yearly service / rental)
    {
      title: "Symphony Desert Air Cooler - Rental / Sale for Summer",
      slug: "symphony-air-cooler-rental-sale",
      description: "High capacity desert air cooler available for purchase or seasonal monthly rental. Cleaned, fully serviced with new honeycomb pads.",
      side: MarketSide.SUPPLY,
      pillar: Pillar.GOODS,
      condition: ItemCondition.OLD,
      frequency: UsageFrequency.DAILY,
      isOffer: true,
      isNewArrival: true,
      price: 1800,
      priceUnit: "month / rental",
      locality: "Station Road, Palej",
      contactPhone: "9904987654",
      status: ListingStatus.ACTIVE,
      userId: provider1.id,
      categoryId: catHomeAppliance.id,
      imageUrl: "https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=600&auto=format&fit=crop&q=80",
    },
    // Slide 4: Skilled Worker (Services Provider)
    {
      title: "Expert House Electrician & Plumber for Repairs & Wiring",
      slug: "expert-house-electrician-plumber-palej",
      description: "Over 10 years experience in residential and commercial wiring, MCB installation, submersible motor repair, and plumbing pipe fitting. Emergency callouts accepted in Palej area.",
      side: MarketSide.SUPPLY,
      pillar: Pillar.SERVICE,
      condition: ItemCondition.NA,
      skillLevel: SkillLevel.SKILLED,
      frequency: UsageFrequency.DAILY,
      isOffer: false,
      isNewArrival: false,
      price: 250,
      priceUnit: "visit",
      locality: "GIDC Colony, Palej",
      contactPhone: "9904987654",
      status: ListingStatus.ACTIVE,
      userId: provider1.id,
      categoryId: catSkilled.id,
      imageUrl: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600&auto=format&fit=crop&q=80",
    },
    // Slide 4: Demand / Requirement for Labour Service (Unskilled)
    {
      title: "Urgent Requirement: 4 Unskilled Workers for Warehouse Loading",
      slug: "urgent-labour-unskilled-warehouse-loading",
      description: "Looking for 4 energetic workers for factory loading and unloading goods at GIDC Palej. Daily wage provided on spot with lunch provided.",
      side: MarketSide.DEMAND,
      pillar: Pillar.SERVICE,
      condition: ItemCondition.NA,
      skillLevel: SkillLevel.UNSKILLED,
      frequency: UsageFrequency.DAILY,
      isOffer: false,
      isNewArrival: true,
      price: 450,
      priceUnit: "day / worker",
      locality: "Palej GIDC Phase 1",
      contactPhone: "9825123456",
      status: ListingStatus.ACTIVE,
      userId: seller1.id,
      categoryId: catUnskilled.id,
      imageUrl: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600&auto=format&fit=crop&q=80",
    },
    // Slide 6 & 7: Job Vacancy
    {
      title: "Vacancy: Accountant & Computer Data Operator",
      slug: "job-vacancy-accountant-tally-operator",
      description: "Reputed manufacturing unit in Palej GIDC requires full-time Accountant with knowledge of Tally Prime, GST filing, and invoice management. 1-3 years experience preferred.",
      side: MarketSide.SUPPLY,
      pillar: Pillar.JOB,
      condition: ItemCondition.NA,
      skillLevel: SkillLevel.SKILLED,
      frequency: UsageFrequency.DAILY,
      isOffer: false,
      isNewArrival: true,
      price: 18000,
      priceUnit: "month",
      locality: "GIDC Industrial Estate, Palej",
      contactPhone: "9904987654",
      status: ListingStatus.ACTIVE,
      userId: provider1.id,
      categoryId: catJobVacancy.id,
      imageUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&auto=format&fit=crop&q=80",
    },
    // Slide 6 & 7: Gardening Information & Nursery guidance
    {
      title: "Gardening & Organic Farming Guidance: Seasonal Vegetables & Fruit Trees",
      slug: "gardening-organic-farming-guidance-palej",
      description: "Information for Palej residents and farmers: Best practices for soil preparation, drip irrigation, pest prevention, and high-yielding organic fertilizer for mango, lemon, and seasonal vegetable crops.",
      side: MarketSide.SUPPLY,
      pillar: Pillar.INFO,
      condition: ItemCondition.NA,
      frequency: UsageFrequency.DAILY,
      isOffer: false,
      isNewArrival: true,
      price: null,
      priceUnit: "Free Consultation",
      locality: "Near NH48 Highway, Palej",
      contactPhone: "9876543210",
      status: ListingStatus.ACTIVE,
      userId: admin.id,
      categoryId: catGardening.id,
      imageUrl: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=600&auto=format&fit=crop&q=80",
    },
    // Slide 2: Daily Uses items
    {
      title: "Pure Farm A2 Cow Milk & Fresh Buffalo Ghee Delivery",
      slug: "farm-fresh-a2-cow-milk-buffalo-ghee",
      description: "Daily doorstep delivery of fresh, unadulterated milk and homemade pure ghee in Palej village and society areas. Daily or monthly subscription available.",
      side: MarketSide.SUPPLY,
      pillar: Pillar.GOODS,
      condition: ItemCondition.NEW,
      frequency: UsageFrequency.DAILY,
      isOffer: true,
      isNewArrival: true,
      price: 70,
      priceUnit: "litre",
      locality: "Opp. Primary School, Palej",
      contactPhone: "9723456789",
      status: ListingStatus.ACTIVE,
      userId: resident1.id,
      categoryId: catDailyUses.id,
      imageUrl: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&auto=format&fit=crop&q=80",
    },
  ];

  for (const item of listings) {
    const { imageUrl, ...data } = item;
    const created = await prisma.listing.create({
      data: {
        ...data,
      },
    });

    if (imageUrl) {
      await prisma.listingImage.create({
        data: {
          url: imageUrl,
          alt: data.title,
          listingId: created.id,
        },
      });
    }
  }

  console.log(`Seeding complete! Seeded categories and ${listings.length} listings.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
