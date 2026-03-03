import { Request } from "express";
import multer, { FileFilterCallback } from "multer";
import { AppError } from "../utils/errors";

const storage = multer.memoryStorage();

/*** File filter for allowed types (images as an example) */
const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/gif"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError("Invalid file type. Only images are allowed.", 400));
  }
};

/*** Multer options */
const multerOptions: multer.Options = {
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
};

/** Create multer instance */
const upload = multer(multerOptions);

export default upload;
