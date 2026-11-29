import type { ResolvedMetadata } from "../types";

/**
 * Checks if a given URL belongs to YouTube
 */
export function isYouTubeUrl(url: URL): boolean {
  const host = url.hostname.toLowerCase();
  return (
    host === "youtube.com" ||
    host === "www.youtube.com" ||
    host === "m.youtube.com" ||
    host === "youtu.be"
  );
}

/**
 * Extracts the 11-character YouTube video ID
 */
export function extractYouTubeVideoId(url: URL): string | null {
  const host = url.hostname.toLowerCase();

  // youtu.be/<id>
  if (host === "youtu.be") {
    const id = url.pathname.slice(1).split("/")[0]?.split("?")[0];
    return id && id.length >= 6 ? id : null;
  }

  // youtube.com/watch?v=<id>
  if (url.searchParams.has("v")) {
    const id = url.searchParams.get("v");
    return id && id.length >= 6 ? id : null;
  }

  // youtube.com/shorts/<id> or youtube.com/embed/<id>
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length >= 2 && (parts[0] === "shorts" || parts[0] === "embed" || parts[0] === "v")) {
    const id = parts[1].split("?")[0];
    return id && id.length >= 6 ? id : null;
  }

  return null;
}

/**
 * Fetches video metadata via YouTube oEmbed API
 */
export async function resolveYouTubeMetadata(url: URL): Promise<ResolvedMetadata> {
  const videoId = extractYouTubeVideoId(url);
  const canonicalUrl = videoId
    ? `https://www.youtube.com/watch?v=${videoId}`
    : url.toString();

  const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(canonicalUrl)}&format=json`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(oembedUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent": "CURIO-Metadata-Resolver/1.0",
        Accept: "application/json",
      },
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`YouTube oEmbed returned HTTP ${res.status}`);
    }

    const data = await res.json();

    // Prefer high-quality thumbnail if videoId is known
    const coverUrl = videoId
      ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
      : data.thumbnail_url || undefined;

    return {
      title: data.title || "YouTube Video",
      creator: data.author_name || "YouTube Creator",
      description: data.author_url ? `Channel: ${data.author_name} (${data.author_url})` : undefined,
      coverUrl,
      genres: ["Video", "Film"],
      sourceUrl: canonicalUrl,
      sourceProvider: "youtube",
      externalId: videoId || undefined,
      domain: "youtube.com",
      detectedType: "movie",
    };
  } catch (err: unknown) {
    clearTimeout(timeoutId);

    // Fallback if oEmbed fails or times out
    return {
      title: videoId ? `YouTube Video (${videoId})` : "YouTube Video",
      creator: "YouTube",
      coverUrl: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : undefined,
      genres: ["Video"],
      sourceUrl: canonicalUrl,
      sourceProvider: "youtube",
      externalId: videoId || undefined,
      domain: "youtube.com",
      detectedType: "movie",
    };
  }
}
