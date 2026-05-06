import {
  S3Client,
  ListObjectsV2Command,
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const REGION = process.env.AWS_REGION || "ap-south-1";
const BUCKET = process.env.BUCKET_NAME || "PASTE_YOUR_BUCKET_NAME_HERE";
const s3 = new S3Client({ region: REGION });

const jsonResponse = (statusCode, body) => ({
  statusCode,
  headers: {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json"
  },
  body: JSON.stringify(body)
});

export const handler = async (event) => {
  try {
    const method = event?.requestContext?.http?.method || event?.httpMethod;
    const path = event?.rawPath || event?.path || "/";

    if (method === "OPTIONS") {
      return jsonResponse(200, { message: "CORS OK" });
    }

    if (!BUCKET || BUCKET === "PASTE_YOUR_BUCKET_NAME_HERE") {
      return jsonResponse(500, {
        message: "BUCKET_NAME environment variable is not configured in Lambda."
      });
    }

    if (method === "GET" && path === "/files") {
      const data = await s3.send(new ListObjectsV2Command({ Bucket: BUCKET }));

      const files = (data.Contents || []).map(file => ({
        name: file.Key,
        size: file.Size,
        lastModified: file.LastModified
      }));

      return jsonResponse(200, { files });
    }

    if (method === "POST" && path === "/upload-url") {
      const body = JSON.parse(event.body || "{}");

      if (!body.fileName) {
        return jsonResponse(400, { message: "fileName is required" });
      }

      const command = new PutObjectCommand({
        Bucket: BUCKET,
        Key: body.fileName,
        ContentType: body.fileType || "application/octet-stream"
      });

      const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });
      return jsonResponse(200, { uploadUrl, expiresIn: 300 });
    }

    if (method === "POST" && path === "/download-url") {
      const body = JSON.parse(event.body || "{}");

      if (!body.fileName) {
        return jsonResponse(400, { message: "fileName is required" });
      }

      const command = new GetObjectCommand({
        Bucket: BUCKET,
        Key: body.fileName
      });

      const downloadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });
      return jsonResponse(200, { downloadUrl, expiresIn: 300 });
    }

    if (method === "DELETE" && path === "/files") {
      const body = JSON.parse(event.body || "{}");

      if (!body.fileName) {
        return jsonResponse(400, { message: "fileName is required" });
      }

      await s3.send(new DeleteObjectCommand({
        Bucket: BUCKET,
        Key: body.fileName
      }));

      return jsonResponse(200, { message: "File deleted successfully" });
    }

    return jsonResponse(404, { message: "Route not found", method, path });
  } catch (error) {
    console.error("Lambda error:", error);
    return jsonResponse(500, {
      message: "Internal server error",
      error: error.message
    });
  }
};
