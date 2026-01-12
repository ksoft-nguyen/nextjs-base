export const PASSWORD_SECRET = process.env.NEXT_PUBLIC_PASSWORD_SECRET;
export const REGION = process.env.NEXT_PUBLIC_REGION;
export const AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID;
export const AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY;
export const IMAGE_UPLOAD_BUCKET = process.env.NEXT_PUBLIC_IMAGE_UPLOAD_BUCKET;
export const FILE_PATH = `https://${IMAGE_UPLOAD_BUCKET}.s3.${REGION}.amazonaws.com`

export const IMAGE_PATH = 'images';
export const ORIGINAL_PATH = 'originals';
export const THUMBNAIL_PATH = 'thumbnails';
export const THUMBNAIL_PATH_2X = 'thumbnails_2x';

export const SESSION_COOKIE_NAME = process.env.SESSION_COOKIE_NAME || ('session-token');
export const NEXT_PUBLIC_ALLOW_DOMAIN = process.env.NEXT_PUBLIC_ALLOW_DOMAIN;