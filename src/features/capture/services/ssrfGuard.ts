import dns from "dns";

/**
 * Validates and normalizes raw user-submitted URLs
 */
export function validateAndSanitizeUrl(rawUrl: string): {
  valid: boolean;
  url?: URL;
  error?: string;
} {
  if (!rawUrl || typeof rawUrl !== "string") {
    return { valid: false, error: "URL cannot be empty." };
  }

  const trimmed = rawUrl.trim();
  if (trimmed.length > 2048) {
    return { valid: false, error: "URL exceeds maximum supported length (2048 chars)." };
  }

  try {
    const parsed = new URL(trimmed);

    // Strict protocol allowlist
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return {
        valid: false,
        error: `Invalid protocol "${parsed.protocol}". Only HTTP and HTTPS links are supported.`,
      };
    }

    if (!parsed.hostname || parsed.hostname.length === 0) {
      return { valid: false, error: "URL is missing a valid hostname." };
    }

    // Reject common dangerous hosts directly
    const lowerHost = parsed.hostname.toLowerCase();
    if (
      lowerHost === "localhost" ||
      lowerHost.endsWith(".localhost") ||
      lowerHost.endsWith(".local") ||
      lowerHost.endsWith(".internal") ||
      lowerHost.endsWith(".arpa") ||
      lowerHost.endsWith(".lan") ||
      isPrivateOrReservedIp(lowerHost)
    ) {
      return { valid: false, error: "Local or private hostnames and IP addresses are not accessible." };
    }

    return { valid: true, url: parsed };
  } catch {
    return { valid: false, error: "The provided string is not a well-formed URL." };
  }
}

/**
 * Checks if a string is an IP address and belongs to private, loopback, link-local, or reserved ranges
 */
export function isPrivateOrReservedIp(ip: string): boolean {
  if (!ip) return false;

  const trimmed = ip.trim().toLowerCase();

  // IPv4 literal check: must be 4 numeric octets
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(trimmed)) {
    const parts = trimmed.split(".").map(Number);
    if (parts.some((p) => isNaN(p) || p < 0 || p > 255)) {
      return true;
    }

    const [b0, b1] = parts;

    // 0.0.0.0/8 (current network)
    if (b0 === 0) return true;

    // 127.0.0.0/8 (loopback)
    if (b0 === 127) return true;

    // 10.0.0.0/8 (private)
    if (b0 === 10) return true;

    // 172.16.0.0/12 (private: 172.16.0.0 - 172.31.255.255)
    if (b0 === 172 && b1 >= 16 && b1 <= 31) return true;

    // 192.168.0.0/16 (private)
    if (b0 === 192 && b1 === 168) return true;

    // 169.254.0.0/16 (link-local)
    if (b0 === 169 && b1 === 254) return true;

    // 100.64.0.0/10 (carrier grade NAT)
    if (b0 === 100 && b1 >= 64 && b1 <= 127) return true;

    // 198.18.0.0/15 (benchmark)
    if (b0 === 198 && (b1 === 18 || b1 === 19)) return true;

    // 224.0.0.0/4 (multicast) & 240.0.0.0/4 (reserved)
    if (b0 >= 224) return true;

    return false;
  }

  // IPv6 literal check
  if (trimmed.includes(":")) {
    if (
      trimmed === "::1" ||
      trimmed === "::" ||
      trimmed.startsWith("fc00:") ||
      trimmed.startsWith("fd") ||
      trimmed.startsWith("fe80:") ||
      trimmed.startsWith("::ffff:127.") ||
      trimmed.startsWith("::ffff:10.") ||
      trimmed.startsWith("::ffff:192.168.") ||
      trimmed.startsWith("::ffff:172.")
    ) {
      return true;
    }
    return false;
  }

  // If not an IP literal, it is a domain name
  return false;
}

/**
 * Validates that hostname resolves strictly to public, non-reserved IP addresses
 */
export async function verifyHostSafe(hostname: string): Promise<{ safe: boolean; error?: string }> {
  const lower = hostname.toLowerCase();

  // If hostname is directly an IP literal
  if (isPrivateOrReservedIp(lower)) {
    return { safe: false, error: "Private or internal IP addresses cannot be accessed." };
  }

  try {
    const addresses = await dns.promises.lookup(hostname, { all: true });
    if (!addresses || addresses.length === 0) {
      return { safe: false, error: "Could not resolve domain name." };
    }

    for (const record of addresses) {
      if (isPrivateOrReservedIp(record.address)) {
        return {
          safe: false,
          error: `Domain resolved to restricted address (${record.address}).`,
        };
      }
    }

    return { safe: true };
  } catch {
    return { safe: false, error: "DNS resolution failed for hostname." };
  }
}
