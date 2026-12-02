import { useState, useRef } from "react";
import { UploadCloud, Trash2, Loader2, Image as ImageIcon } from "lucide-react";
import {
  uploadImageToImageKit,
  deleteImageFromImageKit,
  validateImageFile,
} from "../services/uploadService";
import { useToast } from "../context/ToastContext";

export default function ImageUploader({
  images = [],
  onChange,
  multiple = true,
  maxImages = 8,
  folder = "/property-portal/properties",
  label = "Upload Property Photos via ImageKit",
}) {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);
  const toast = useToast();

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    if (multiple && images.length + files.length > maxImages) {
      toast.error(`Maximum ${maxImages} images allowed.`);
      return;
    }

    for (const file of files) {
      const err = validateImageFile(file);
      if (err) {
        toast.error(err);
        return;
      }
    }

    setUploading(true);
    try {
      const targetFiles = multiple ? files : [files[0]];
      const uploaded = [];
      for (const file of targetFiles) {
        const res = await uploadImageToImageKit(file, folder);
        uploaded.push(res);
      }

      if (multiple) {
        onChange([...images, ...uploaded]);
      } else {
        if (images[0]?.fileId) {
          await deleteImageFromImageKit(images[0].fileId).catch(() => {});
        }
        onChange(uploaded);
      }
      toast.success(`${uploaded.length} image(s) uploaded to ImageKit`);
    } catch (err) {
      toast.error(err.message || "Failed to upload image to ImageKit");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemove = async (idx) => {
    const target = images[idx];
    const next = images.filter((_, i) => i !== idx);
    onChange(next);
    if (target?.fileId) {
      try {
        await deleteImageFromImageKit(target.fileId);
      } catch {
        // Ignore cleanup failure
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-slate-200">{label}</label>
        <span className="text-xs text-teal-300/90">
          {multiple ? `${images.length}/${maxImages} uploaded` : images.length ? "1/1 uploaded" : "JPG, PNG, WEBP (max 5MB)"}
        </span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => !uploading && fileInputRef.current?.click()}
        className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
          dragActive
            ? "border-teal-400 bg-teal-500/10"
            : "border-white/15 bg-[#08152B] hover:border-teal-400/50 hover:bg-[#0D1E3A]"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple={multiple}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />

        <div className="flex flex-col items-center gap-2">
          {uploading ? (
            <>
              <Loader2 className="h-8 w-8 text-teal-400 animate-spin" />
              <p className="text-sm font-medium text-teal-200">Uploading directly to ImageKit...</p>
            </>
          ) : (
            <>
              <div className="p-3 rounded-xl bg-teal-500/15 text-teal-300 border border-teal-400/20">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-white">
                Drag & drop photos here, or <span className="text-teal-400 underline">browse files</span>
              </p>
              <p className="text-xs text-slate-400">
                Stored securely on ImageKit CDN • JPG, PNG, WEBP, GIF up to 5MB
              </p>
            </>
          )}
        </div>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {images.map((img, idx) => (
            <div
              key={img.fileId || img.url || idx}
              className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-white/15 bg-[#0A1830]"
            >
              <img
                src={img.url}
                alt={`Uploaded preview ${idx + 1}`}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              {idx === 0 && multiple && (
                <span className="absolute top-2 left-2 rounded-md bg-amber-500/90 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-950">
                  Cover
                </span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove(idx);
                }}
                className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-950/80 text-rose-400 hover:bg-rose-600 hover:text-white transition-colors"
                title="Remove image from ImageKit"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {images.length === 0 && (
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ImageIcon className="h-4 w-4 text-amber-400" />
          <span>Every listing requires real ImageKit-uploaded photography.</span>
        </div>
      )}
    </div>
  );
}
