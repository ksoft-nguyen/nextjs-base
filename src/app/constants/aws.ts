export const AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID;
export const AWS_SECRET_ACCESS_KEY =
  process.env.AWS_SECRET_ACCESS_KEY;
export const REGION = process.env.NEXT_PUBLIC_REGION;
export const IMAGE_UPLOAD_BUCKET = process.env.NEXT_PUBLIC_IMAGE_UPLOAD_BUCKET;
export const FILE_PATH = `https://${IMAGE_UPLOAD_BUCKET}.s3.${REGION}.amazonaws.com`;
export const IMAGE_KEY_FILE = "images";
