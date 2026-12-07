import multer from "multer";

const storage = multer.memoryStorage();

/**
 * Configure in-memory multipart uploads with a 5 MB per-file and 7-file limit.
 */
export const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 7,
  },
});
