import prisma from "../prisma/prisma";

/**
 * Dipanggil setelah sebuah Function Sheet berhasil dibuat.
 * Membuat satu DistributionLog (status PENDING) untuk SETIAP Department
 * yang ada di database, supaya setiap departemen punya checklist sendiri.
 */
export async function createDistributionLogsForSheet(functionSheetId: string) {
    const departments = await prisma.department.findMany();

    if (departments.length === 0) {
        // Tidak ada department terdaftar, tidak ada yang perlu dibuat.
        return [];
    }

    const logs = await prisma.$transaction(
        departments.map((dept) =>
            prisma.distributionLog.create({
                data: {
                    functionSheetId,
                    departmentId: dept.id,
                    status: "PENDING",
                },
            })
        )
    );

    return logs;
}

/**
 * Dipanggil setiap kali sebuah Function Sheet dibuat ATAU diupdate
 * (baik dari "catat order cepat" maupun "lengkapi detail nanti").
 *
 * Cek: apakah sheet ini sudah punya venue + PDF (artinya sudah lengkap),
 * dan apakah checklist distribusinya BELUM pernah dibuat sebelumnya.
 * Kalau dua kondisi itu terpenuhi -> otomatis buat checklist ke semua department.
 *
 * Marketing tidak perlu klik apapun untuk memicu ini — cukup lengkapi
 * venue & upload PDF, sistem yang mendeteksi sendiri.
 */
export async function maybeCreateDistributionLogs(functionSheetId: string) {
    const sheet = await prisma.functionSheet.findUnique({
        where: { id: functionSheetId },
        include: { distributions: true },
    });

    if (!sheet) {
        throw new Error("Function sheet tidak ditemukan");
    }

    const isComplete = !!sheet.venueId && !!sheet.pdfFile;
    const alreadyDistributed = sheet.distributions.length > 0;

    if (isComplete && !alreadyDistributed) {
        return createDistributionLogsForSheet(functionSheetId);
    }

    // Belum lengkap, atau checklist-nya sudah pernah dibuat -> tidak melakukan apa-apa.
    return null;
}

/**
 * Helper kecil untuk ditampilkan di frontend: sheet ini statusnya
 * "Menunggu detail venue & sheet" atau "Siap didistribusikan" —
 * dihitung langsung dari data, bukan kolom status tersendiri.
 */
export function getSheetReadiness(sheet: { venueId: string | null; pdfFile: string | null }) {
    const isComplete = !!sheet.venueId && !!sheet.pdfFile;
    return isComplete ? "READY" : "INCOMPLETE";
}

/**
 * Ambil semua status distribusi untuk satu Function Sheet,
 * lengkap dengan nama departemennya (untuk ditampilkan sebagai checklist).
 */
export async function getDistributionsBySheetId(functionSheetId: string) {
    return prisma.distributionLog.findMany({
        where: { functionSheetId },
        include: {
            department: {
                select: { id: true, name: true },
            },
        },
        orderBy: {
            department: { name: "asc" },
        },
    });
}

/**
 * Update status satu DistributionLog (misal: PENDING -> DELIVERED).
 * distributedAt otomatis diisi waktu sekarang saat status jadi DELIVERED,
 * dan otomatis dikosongkan lagi kalau di-uncheck balik ke PENDING.
 */
export async function updateDistributionStatus(
    distributionLogId: string,
    status: "PENDING" | "DELIVERED",
    notes?: string
) {
    const log = await prisma.distributionLog.findUnique({
        where: { id: distributionLogId },
    });

    if (!log) {
        throw new Error("Data distribusi tidak ditemukan");
    }

    return prisma.distributionLog.update({
        where: { id: distributionLogId },
        data: {
            status,
            distributedAt: status === "DELIVERED" ? new Date() : null,
            ...(notes !== undefined ? { notes } : {}),
        },
        include: {
            department: {
                select: { id: true, name: true },
            },
        },
    });
}

/**
 * Daftar semua department (dipakai untuk dropdown/seed check di frontend).
 */
export async function getAllDepartments() {
    return prisma.department.findMany({
        orderBy: { name: "asc" },
    });
}

/**
 * Tandai banyak DistributionLog sekaligus jadi DELIVERED —
 * dipakai marketing saat sekali jalan mengantar beberapa Function Sheet
 * ke satu atau lebih department dalam satu kali klik.
 */
export async function bulkMarkDelivered(
    functionSheetIds: string[],
    departmentIds: string[],
    notes?: string
) {
    return prisma.distributionLog.updateMany({
        where: {
            functionSheetId: { in: functionSheetIds },
            departmentId: { in: departmentIds },
        },
        data: {
            status: "DELIVERED",
            distributedAt: new Date(),
            ...(notes !== undefined ? { notes } : {}),
        },
    });
}