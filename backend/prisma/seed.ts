import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Seeding database...");

    // ==========================
    // Seed Department
    // ==========================
    const departments = [
        "Front Office",
        "Accounting",
        "Engineering",
        "Housekeeping",
        "Security",
        "Kitchen",
        "FB Service",
        "Sales & Marketing",
        "Human Resource",
        "Purchasing",
        "IT"
    ];

    for (const name of departments) {
        await prisma.department.upsert({
            where: { name },
            update: {},
            create: { name },
        });
    }

    console.log("✅ Department seeded");

    // ==========================
    // Seed Admin
    // ==========================

    const hashedPassword = await bcrypt.hash("admin123", 10);

    await prisma.user.upsert({
        where: {
            email: "admin@innaconnect.com",
        },
        update: {},
        create: {
            fullName: "Administrator",
            email: "admin@innaconnect.com",
            password: hashedPassword,
            role: UserRole.ADMIN,
        },
    });

    console.log("✅ Admin seeded");
}

main()
    .then(async () => {
        await prisma.$disconnect();
        console.log("🎉 Seeding selesai");
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });