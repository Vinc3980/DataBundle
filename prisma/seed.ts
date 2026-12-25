import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Clean existing data
  await prisma.adminSession.deleteMany();
  await prisma.order.deleteMany();
  await prisma.bundle.deleteMany();
  await prisma.network.deleteMany();
  await prisma.walletTopUp.deleteMany();
  await prisma.user.deleteMany();

  // Create networks
  const mtn = await prisma.network.create({
    data: {
      name: "MTN",
      color: "#FFCC00",
    },
  });

  const telecel = await prisma.network.create({
    data: {
      name: "Telecel",
      color: "#E4002B",
    },
  });

  const airtelTigo = await prisma.network.create({
    data: {
      name: "AirtelTigo",
      color: "#0066B3",
    },
  });

  // MTN bundles
  const mtnBundles = [
    { dataSize: "1GB", validityDays: 7, costPrice: 4.5, sellPrice: 6.0 },
    { dataSize: "2GB", validityDays: 14, costPrice: 8.0, sellPrice: 11.0 },
    { dataSize: "5GB", validityDays: 30, costPrice: 18.0, sellPrice: 23.0 },
    { dataSize: "10GB", validityDays: 30, costPrice: 35.0, sellPrice: 40.0 },
    { dataSize: "15GB", validityDays: 30, costPrice: 48.0, sellPrice: 55.0 },
    { dataSize: "20GB", validityDays: 30, costPrice: 62.0, sellPrice: 70.0 },
  ];

  // Telecel bundles
  const telecelBundles = [
    { dataSize: "1GB", validityDays: 7, costPrice: 4.0, sellPrice: 5.5 },
    { dataSize: "2GB", validityDays: 14, costPrice: 7.5, sellPrice: 10.0 },
    { dataSize: "5GB", validityDays: 30, costPrice: 17.0, sellPrice: 22.0 },
    { dataSize: "10GB", validityDays: 30, costPrice: 32.0, sellPrice: 38.0 },
    { dataSize: "15GB", validityDays: 30, costPrice: 45.0, sellPrice: 52.0 },
    { dataSize: "20GB", validityDays: 30, costPrice: 58.0, sellPrice: 68.0 },
  ];

  // AirtelTigo bundles
  const airtelTigoBundles = [
    { dataSize: "1GB", validityDays: 7, costPrice: 4.2, sellPrice: 5.8 },
    { dataSize: "2GB", validityDays: 14, costPrice: 7.8, sellPrice: 10.5 },
    { dataSize: "5GB", validityDays: 30, costPrice: 17.5, sellPrice: 22.5 },
    { dataSize: "10GB", validityDays: 30, costPrice: 33.0, sellPrice: 39.0 },
    { dataSize: "15GB", validityDays: 30, costPrice: 46.0, sellPrice: 53.0 },
    { dataSize: "20GB", validityDays: 30, costPrice: 60.0, sellPrice: 69.0 },
  ];

  const createBundles = async (networkId: string, bundles: typeof mtnBundles) => {
    for (const bundle of bundles) {
      await prisma.bundle.create({
        data: { networkId, ...bundle },
      });
    }
  };

  await createBundles(mtn.id, mtnBundles);
  await createBundles(telecel.id, telecelBundles);
  await createBundles(airtelTigo.id, airtelTigoBundles);

  // Create admin user with hashed password
  const hashedPassword = await bcrypt.hash("Admin@2026!", 12);
  await prisma.user.create({
    data: {
      email: "admin@dataghana.com",
      name: "Admin",
      role: "ADMIN",
      password: hashedPassword,
    },
  });

  // Initial wallet top-up
  await prisma.walletTopUp.create({
    data: {
      amount: 1000,
      note: "Initial wallet funding",
    },
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
