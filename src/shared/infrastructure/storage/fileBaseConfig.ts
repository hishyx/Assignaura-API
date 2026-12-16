import { S3Client } from "@aws-sdk/client-s3";
import env from "../envConfig.js";

const { FILEBASE_KEY, FILEBASE_SECRET, FILEBASE_BUCKET, FILEBASE_ENDPOINT } =
  env;

if (
  !FILEBASE_KEY ||
  !FILEBASE_SECRET ||
  !FILEBASE_BUCKET ||
  !FILEBASE_ENDPOINT
) {
  throw new Error("Missing Filebase environment variables");
}

export const FILEBASE_BUCKET_NAME = FILEBASE_BUCKET;

export const filebase = new S3Client({
  endpoint: FILEBASE_ENDPOINT,
  region: "auto",
  credentials: {
    accessKeyId: FILEBASE_KEY,
    secretAccessKey: FILEBASE_SECRET,
  },
  forcePathStyle: true,
});
