import ImageKit from "imagekit";
import { ENV } from "../config/env";
import logger from "../utils/logger";

if (
  !ENV.IMAGEKIT_PRIVATE_KEY ||
  !ENV.IMAGEKIT_PUBLIC_KEY ||
  !ENV.IMAGEKIT_URL_ENDPOINT
) {
  logger.error("❌ ImageKit credentials not found");
  process.exit(1);
}

export const imagekit = new ImageKit({
  publicKey: ENV.IMAGEKIT_PUBLIC_KEY,
  privateKey: ENV.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: ENV.IMAGEKIT_URL_ENDPOINT,
});

/** helper for uploading files directly.*/
export async function uploadToImageKit(
  fileBuffer: Buffer,
  fileName: string,
  folder: string = "/avatars"
): Promise<{ url: string; fileId: string }> {
  try {
    const uploadResponse = await imagekit.upload({
      file: fileBuffer,
      fileName,
      folder,
    });

    return {
      url: uploadResponse.url,
      fileId: uploadResponse.fileId,
    };
  } catch (error) {
    logger.error("❌ ImageKit Upload Error:", error);
    throw new Error("Image upload failed.");
  }
}
