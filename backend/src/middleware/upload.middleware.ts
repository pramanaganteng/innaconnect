import multer from "multer";
import path from "path";

import fs from "fs";

const storage = multer.diskStorage({
    destination(req, file, cb) {
        let folder = "uploads/function-sheets";
        if (file.fieldname === "profilePicture") {
            folder = "uploads/profiles";
        }
        
        // Ensure folder exists
        if (!fs.existsSync(folder)) {
            fs.mkdirSync(folder, { recursive: true });
        }
        
        cb(null, folder);
    },

    filename(req, file, cb) {
        const uniqueName = Date.now() + path.extname(file.originalname);
        cb(null, uniqueName);
    },
});

const upload = multer({
    storage,
});

export default upload;