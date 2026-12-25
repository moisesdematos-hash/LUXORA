import { getSupabaseClient } from "./supabase";

const BUCKET_NAME = "luxora-images";

function dataUrlToBlob(dataUrl: string): { blob: Blob; ext: string } | null {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  const mime = match[1];
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const ext = mime.includes("png") ? "png" : mime.includes("webp") ? "webp" : "jpg";
  return { blob: new Blob([bytes], { type: mime }), ext };
}

/**
 * Uploads a base64 data URL image to Supabase Storage (`luxora-images`).
 * Falls back safely to the original string if Supabase or the bucket is unavailable.
 */
export async function uploadImageIfDataUrl(
  image: string,
  folder: "originals" | "generated" = "generated"
): Promise<string> {
  if (!image || !image.startsWith("data:")) return image;

  const supabase = getSupabaseClient();
  if (!supabase) return image;

  const converted = dataUrlToBlob(image);
  if (!converted) return image;

  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${converted.ext}`;

  try {
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, converted.blob, {
        contentType: converted.blob.type,
        upsert: false,
      });

    if (error) return image;

    const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
    return data?.publicUrl || image;
  } catch {
    return image;
  }
}
