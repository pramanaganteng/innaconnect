import prisma from "../prisma/prisma";

export async function getAllVenues() {
    return prisma.venue.findMany({ orderBy: { name: "asc" } });
}

export async function createVenue(name: string) {
    const existing = await prisma.venue.findUnique({ where: { name } });
    if (existing) {
        throw new Error("Venue dengan nama itu sudah ada");
    }
    return prisma.venue.create({ data: { name } });
}

export async function updateVenue(id: string, name: string) {
    const venue = await prisma.venue.findUnique({ where: { id } });
    if (!venue) {
        throw new Error("Venue tidak ditemukan");
    }
    return prisma.venue.update({ where: { id }, data: { name } });
}

export async function deleteVenue(id: string) {
    const venue = await prisma.venue.findUnique({ where: { id } });
    if (!venue) {
        throw new Error("Venue tidak ditemukan");
    }

    const usageCount = await prisma.functionSheet.count({ where: { venueId: id } });
    if (usageCount > 0) {
        throw new Error("Venue ini masih dipakai di function sheet, tidak bisa dihapus");
    }

    return prisma.venue.delete({ where: { id } });
}