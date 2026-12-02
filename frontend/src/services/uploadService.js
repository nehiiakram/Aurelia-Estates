import api from "./api";

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export function validateImageFile(file) {
  if (!file) return "No file selected.";
  if (!ALLOWED_TYPES.includes(file.type)) {
    return `Unsupported format (${file.name}). Use JPG, PNG, WEBP, or GIF.`;
  }
  if (file.size > MAX_SIZE_BYTES) {
    return `${file.name} exceeds the 5MB size limit.`;
  }
  return null;
}

/**
 * Uploads an image via ImageKit authentication parameters (direct ImageKit upload
 * when IMAGEKIT_PUBLIC_KEY is configured, or authenticated backend ImageKit relay).
 * Returns { url, fileId } stored in MongoDB.
 */
export async function uploadImageToImageKit(file, folder = "/property-portal/properties") {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  // Request ImageKit upload auth parameters from backend
  const { data: authParams } = await api.get("/upload/auth");

  if (authParams?.publicKey && authParams?.signature && authParams?.token) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("fileName", `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`);
    formData.append("publicKey", authParams.publicKey);
    formData.append("signature", authParams.signature);
    formData.append("expire", String(authParams.expire));
    formData.append("token", authParams.token);
    formData.append("folder", folder);

    const response = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
      method: "POST",
      body: formData,
    });

    if (response.ok) {
      const result = await response.json();
      return {
        url: result.url,
        fileId: result.fileId,
      };
    }
  }

  // Fallback to backend ImageKit upload endpoint using server credentials
  const backendForm = new FormData();
  backendForm.append("image", file);
  backendForm.append("folder", folder.includes("avatars") ? "avatars" : "properties");

  const { data } = await api.post("/upload", backendForm, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return {
    url: data.url,
    fileId: data.fileId,
  };
}

export async function deleteImageFromImageKit(fileId) {
  if (!fileId) return;
  await api.delete(`/upload/${encodeURIComponent(fileId)}`);
}
