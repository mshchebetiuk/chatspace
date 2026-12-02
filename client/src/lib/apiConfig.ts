const apiUrl = process.env.NEXT_PUBLIC_API_URL;

if (typeof apiUrl !== "string" || apiUrl.trim() === "") {
  throw new Error("Missing or empty NEXT_PUBLIC_ARI_URL environment variable");
}

const trimmedApiUrl = apiUrl.trim();
let parsedUrl: URL;

try {
  parsedUrl = new URL(trimmedApiUrl);
} catch {
  throw new Error(
    `Invalid NEXT_PUBLIC_API_URL: "${trimmedApiUrl}" is not a valid URL`,
  );
}

if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
  throw new Error(
    `Invalid protocol in NEXT_PUBLIC_API_URL: "${parsedUrl.protocol}". Only http: and https: are allowed`,
  );
}

if (parsedUrl.username !== "" || parsedUrl.password !== "") {
  throw new Error(
    "Credentials (username or password) are not allowed in NEXT_PUBLIC_API_URL",
  );
}

if (parsedUrl.search !== "" || parsedUrl.hash !== "") {
  throw new Error(
    "Query parameters or hash fragments are not allowed in NEXT_PUBLIC_API_URL",
  );
}

export const API_BASE_URL = `${parsedUrl.origin}${parsedUrl.pathname}`.replace(
  /\/+$/,
  "",
);

export function buildApiUrl(endpointPath: string): string {
  const normalizedPath = endpointPath.trim();

  if (normalizedPath === "") {
    return API_BASE_URL;
  }

  if (/^https?:\/\//i.test(normalizedPath)) {
    throw new Error(
      `Endpoint path must be relative, received full URL: "${endpointPath}"`,
    );
  }

  const cleanPath = normalizedPath.replace(/^\/+/, "");
  return `${API_BASE_URL}/${cleanPath}`;
}
