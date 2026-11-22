export const MAX_FILE_BYTES = 10 * 1024 * 1024;

// PDF বা ছবি — Browser থেকে সরাসরি Cloudinary তে; স্বাক্ষরে যা আছে শুধু সেগুলোই পাঠানো হয়
export const uploadFile = async (file, signature) => {
  const form = new FormData();
  form.append("file", file);
  form.append("api_key", signature.apiKey);
  ["timestamp", "folder", "allowed_formats", "transformation", "type"].forEach((key) => signature[key] !== undefined && form.append(key, signature[key]));
  form.append("signature", signature.signature);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`, { method: "POST", body: form });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || "Upload failed");

  return { publicId: result.public_id, version: result.version, signature: result.signature, url: result.secure_url, format: result.format, size: result.bytes, name: file.name };
};

// Download — Cloudinary কে "ফাইল হিসেবে দাও" বলা
export const downloadUrl = (url) => url.replace("/upload/", "/upload/fl_attachment/");
