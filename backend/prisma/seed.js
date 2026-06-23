import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.hostel.createMany({
    data: [
      { name: "Boys Hostel 1", capacity: 400 },
      { name: "Boys Hostel 2", capacity: 400 },
      { name: "Boys Hostel 3", capacity: 400 },
      { name: "Boys Hostel 4", capacity: 400 },
      { name: "Boys Hostel 5", capacity: 400 },
      { name: "Boys Hostel 6", capacity: 400 },
      { name: "Boys Hostel 7", capacity: 400 },

      { name: "Girls Hostel 8", capacity: 300 },
      { name: "Girls Hostel 9", capacity: 300 },

      { name: "Boys Hostel 10", capacity: 400 },
      { name: "Boys Hostel 11", capacity: 400 },
      { name: "Boys Hostel 12", capacity: 400 },
      { name: "Boys Hostel 13", capacity: 400 },
    ],
    skipDuplicates: true,
  });

  console.log("Hostels seeded successfully");
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });