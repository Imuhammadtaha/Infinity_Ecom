import { CloudinaryStorage } from "multer-storage-cloudinary";
import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 
 * @param {Object} options 
 * @param {string} options.folder 
 * @param {string} options.resourceType 
 * @param {function} options.format .
 * @param {function} options.publicId 
 * @returns {CloudinaryStorage} 
 */
const createCloudinaryStorage = ({
  folder = "default_folder",
  resourceType = "image",
  format = async () => "png",
  publicId,
}) => {
  return new CloudinaryStorage({
    cloudinary,
    params: {
      folder,
      resource_type: resourceType,
      format,
      public_id:
        publicId || ((req, file) => `${Date.now()}_${file.originalname}`),
    },
  });
};

export { createCloudinaryStorage };
