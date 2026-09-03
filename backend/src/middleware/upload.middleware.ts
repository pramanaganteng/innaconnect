import multer from "multer";

// 🔄 SEBELUMNYA: multer.diskStorage() -> simpan file ke folder lokal (uploads/)
// 🔄 SEKARANG: multer.memoryStorage() -> file ditampung di RAM sementara,
// lalu diteruskan ke Supabase Storage di controller. Ini WAJIB karena
// Vercel serverless tidak punya disk permanen untuk simpan file.
const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // maksimal 10MB per file
    fileFilter: (req, file, cb) => {
        if (file.mimetype !== "application/pdf") {
            return cb(new Error("Hanya file PDF yang diizinkan"));
        }
        cb(null, true);
    },
});

export default upload;