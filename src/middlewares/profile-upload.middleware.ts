import multer from "multer";
import ApiError from "../utils/ApiError";

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const profileUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (req, file, callback) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return callback(
        new ApiError(400, "Only JPG, PNG and WEBP images are allowed.")
      );
    }

    callback(null, true);
  },
});

export default profileUpload;
