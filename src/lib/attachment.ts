import { AttachmentKind } from "@dataTypes/messageTypes";

const IMAGE_EXT = new Set(["jpg","jpeg","png","gif","webp","bmp","svg","heic","heif"]);
const VIDEO_EXT = new Set(["mp4","webm","mov","mkv","avi","m4v"]);
const AUDIO_EXT = new Set(["mp3","wav","m4a","ogg","flac"]);

export function getExtensionFromUrl(url: string): string {
    // http/https 아닌 경우 그냥 빈 문자열 반환
    if (!/^https?:\/\//i.test(url)) return "";
  
    try {
      const { pathname } = new URL(url);
      const filename = pathname.split("/").pop() ?? "";
      const m = filename.match(/\.([^.]+)$/);
      return m ? m[1].toLowerCase() : "";
    } catch {
      return "";
    }
  }
  

export function detectAttachmentKind(
  url: string,
  contentType?: string | null
): AttachmentKind {
  const ct = contentType?.toLowerCase() || "";

  if (ct.startsWith("image/")) return "image";
  if (ct.startsWith("video/")) return "video";
  if (ct.startsWith("audio/")) return "audio";
  if (ct === "application/pdf") return "pdf";
  if (ct.startsWith("text/")) return "text";

  const ext = getExtensionFromUrl(url);
  if (["jpg", "jpeg", "png", "gif", "webp", "bmp", "svg"].includes(ext))
    return "image";
  if (["mp4", "webm", "mov", "mkv", "avi", "m4v"].includes(ext))
    return "video";
  if (["mp3", "wav", "m4a", "ogg", "flac"].includes(ext)) return "audio";
  if (ext === "pdf") return "pdf";
  if (["txt", "md", "log"].includes(ext)) return "text";

  return "other";
}

export function detectAttachmentFromContent(content: string): {
  ok: boolean;
  kind: AttachmentKind;
  ext: string;
  url: string;
} {
  const url = content.trim();

  // 1) http/https 체크
  if (!/^https?:\/\//i.test(url)) {
    return { ok: false, kind: "other", ext: "", url };
  }

  // 2) 확장자 추출
  const ext = getExtensionFromUrl(url);
  if (!ext) {
    return { ok: false, kind: "other", ext: "", url };
  }

  return { ok: true, kind: kindFromExtension(ext), ext, url };
}

export function kindFromExtension(ext: string): AttachmentKind {
  if (IMAGE_EXT.has(ext)) return "image";
  if (VIDEO_EXT.has(ext)) return "video";
  if (AUDIO_EXT.has(ext)) return "audio";
  if (ext === "pdf") return "pdf";
  if (["txt","md","log"].includes(ext)) return "text";
  if (!ext) return "other";
  return "other";
}

