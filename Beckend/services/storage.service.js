import ImageKit from "@imagekit/nodejs";
import dotenv from "dotenv";

dotenv.config();

const client = new ImageKit({
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
});

export function getImageKitAuthParams() {
  const authParams = client.helper.getAuthenticationParameters();
  return {
    ...authParams,
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY || "",
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT || "",
  };
}

export async function uploadFile(buffer, originalName = "image.jpg", folder = "/property-portal") {
  const safeName = (originalName || "image.jpg").replace(/[^a-zA-Z0-9._-]/g, "_");
  const response = await client.files.upload({
    file: buffer.toString("base64"),
    fileName: `${Date.now()}-${safeName}`,
    folder,
  });

  return {
    url: response.url,
    fileId: response.fileId,
    name: response.name,
    thumbnailUrl: response.thumbnailUrl || response.url,
  };
}

export async function deleteFile(fileId) {
  if (!fileId) return null;
  try {
    return await client.files.delete(fileId);
  } catch (err) {
    console.warn(`ImageKit delete warning for ${fileId}:`, err.message);
    return null;
  }
}

export default uploadFile;
