import { useState, useRef } from "react";
import { Upload, Image as ImageIcon, X } from "lucide-react";
import {
  validateImageFile,
  uploadImageToBucket,
} from "../../services/supabase/storageService";

export default function ImageUploadField({
  label = "Photograph",
  bucket,
  prefix = "item",
  imageUrl = "",
  onChange,
  helperText = "Allowed: JPEG, PNG, WEBP, AVIF • Max 5 MB • Genuine restaurant/food/venue photography only.",
}) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [localPreview, setLocalPreview] = useState("");

  const activePreview = localPreview || imageUrl;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setLocalPreview(previewUrl);
    setUploading(true);

    try {
      const { publicUrl, storagePath } = await uploadImageToBucket(
        bucket,
        file,
        prefix
      );
      onChange({ image_url: publicUrl, storage_path: storagePath });
      setLocalPreview("");
    } catch (err) {
      setError(err.message || "Image upload failed.");
      setLocalPreview("");
    } finally {
      setUploading(false);
      URL.revokeObjectURL(previewUrl);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#17110E]/75">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row gap-4 items-start">
        {/* Preview Frame */}
        <div className="relative w-full sm:w-36 h-28 rounded-xl overflow-hidden border border-[#D8C5A8] bg-[#EFE4D2]/60 shrink-0 flex items-center justify-center">
          {activePreview ? (
            <>
              <img
                src={activePreview}
                alt="Preview"
                className="w-full h-full object-cover"
              />
              {!uploading && (
                <button
                  type="button"
                  onClick={() => onChange({ image_url: "", storage_path: "" })}
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#090807]/80 text-[#F4EBDD] flex items-center justify-center hover:bg-red-700 cursor-pointer"
                  aria-label="Clear image"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center gap-1 text-[#8C7052]">
              <ImageIcon className="w-6 h-6" />
              <span className="text-[10px] uppercase tracking-wider">No image</span>
            </div>
          )}
          {uploading && (
            <div className="absolute inset-0 bg-[#17110E]/70 flex items-center justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-[#C5A477]/40 border-t-[#C5A477] animate-spin" />
            </div>
          )}
        </div>

        {/* Upload Button + URL Field */}
        <div className="flex-1 w-full space-y-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#17110E] text-[#F4EBDD] hover:bg-[#2A201B] text-xs font-medium tracking-wide cursor-pointer disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5 text-[#C5A477]" />
              {uploading ? "Uploading to Supabase..." : "Upload Image"}
            </button>
          </div>

          <input
            type="text"
            value={imageUrl}
            onChange={(e) =>
              onChange({ image_url: e.target.value, storage_path: "" })
            }
            placeholder="/images/food/... or https://..."
            className="w-full px-3 py-2 rounded-xl bg-white border border-[#D8C5A8] text-xs text-[#17110E] placeholder:text-[#8C7052]/60 focus:outline-none focus:border-[#C5A477]"
          />

          <p className="text-[11px] text-[#8C7052] leading-snug">{helperText}</p>

          {error && (
            <p className="text-xs text-red-700 font-medium">{error}</p>
          )}
        </div>
      </div>
    </div>
  );
}
