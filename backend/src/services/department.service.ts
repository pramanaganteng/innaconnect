import prisma from "../prisma/prisma";

export async function getAllDepartments() {
    return prisma.department.findMany({ orderBy: { name: "asc" } });
}

export async function createDepartment(name: string) {
    const existing = await prisma.department.findUnique({ where: { name } });
    if (existing) {
        throw new Error("Departemen dengan nama itu sudah ada");
    }
    return prisma.department.create({ data: { name } });
}

export async function updateDepartment(id: string, name: string) {
    const department = await prisma.department.findUnique({ where: { id } });
    if (!department) {
        throw new Error("Departemen tidak ditemukan");
    }
    return prisma.department.update({ where: { id }, data: { name } });
}

export async function deleteDepartment(id: string) {
    const department = await prisma.department.findUnique({ where: { id } });
    if (!department) {
        throw new Error("Departemen tidak ditemukan");
    }

    // Cegah hapus department yang masih punya riwayat distribusi,
    // supaya data histori tidak jadi rusak/hilang referensinya.
    const usageCount = await prisma.distributionLog.count({
        where: { departmentId: id },
    });
    if (usageCount > 0) {
        throw new Error(
            "Departemen ini masih punya riwayat distribusi, tidak bisa dihapus"
        );
    }

    return prisma.department.delete({ where: { id } });
}