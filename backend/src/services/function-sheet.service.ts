import prisma from "../prisma/prisma";

export async function getAllFunctionSheets() {
    return await prisma.functionSheet.findMany({
        include: {
            createdBy: {
                select: {
                    id: true,
                    fullName: true,
                    role: true,
                },
            },
            venue: true,
            distributions: {
                select: { status: true }
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
}

interface CreateFunctionSheetInput {
    title: string;
    clientName: string;
    eventType: string;
    eventDate: Date;
    venueId?: string | null;
    pdfFile?: string | null; // 🔄 sekarang opsional, biar update tanpa file baru tidak wajib kirim ini
    notes?: string;
    createdById: string;
}

export async function createFunctionSheet(
    data: CreateFunctionSheetInput
) {
    return await prisma.functionSheet.create({
        data,
    });
}

export async function getFunctionSheetById(id: string) {
    return await prisma.functionSheet.findUnique({
        where: {
            id,
        },
        include: {
            createdBy: {
                select: {
                    id: true,
                    fullName: true,
                    role: true,
                },
            },
            venue: true,
            distributions: {
                select: { status: true }
            },
        },
    });
}

export async function updateFunctionSheet(
    id: string,
    data: CreateFunctionSheetInput
) {
    return await prisma.functionSheet.update({
        where: {
            id,
        },
        data,
    });
}

export async function deleteFunctionSheet(
    id: string
) {
    return await prisma.functionSheet.delete({
        where: {
            id,
        },
    })
}