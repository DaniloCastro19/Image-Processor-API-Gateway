import multer from 'multer';

export const filesUpload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
        files: 1 // One file per request by the moment
    },
    fileFilter: (req, file, cb) => {
        // Validates that is an image
        if (file.mimetype.startsWith('image/')){
            cb(null, true);
        } else {
            cb(new Error('Only images files are allowed.'));
        }
    }
});
