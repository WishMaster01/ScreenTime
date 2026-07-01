import { prisma } from "../prisma.js";

async function main() {
  await prisma.user.createMany({
    data: [
      {
        id: "demo-admin",
        name: "Admin User",
        email: "admin@example.com",
        image: "",
      },
    ],
    skipDuplicates: true,
  });

  console.log("Seeded demo user");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
