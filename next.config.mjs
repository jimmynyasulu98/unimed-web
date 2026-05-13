const defaultImageHosts = ["images.unsplash.com"];

const configuredImageHosts = [
  ...parseCsv(process.env.STORAGE_IMAGE_HOSTS),
  ...parseCsv(process.env.STORAGE_DOCUMENT_HOSTS),
  ...defaultImageHosts,
  process.env.CLOUDINARY_CLOUD_NAME ? "res.cloudinary.com" : "",
  hostnameFromUrl(process.env.STORAGE_IMAGE_BASE_URL),
  hostnameFromUrl(process.env.STORAGE_DOCUMENT_BASE_URL),
  'images.gmanews.tv',
  "l1kcazi8o1fhvk3i.public.blob.vercel-storage.com"
].filter(Boolean);

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: process.env.NEXT_SERVER_ACTION_BODY_SIZE_LIMIT || "550mb"
    }
  },
  images: {
    remotePatterns: unique(configuredImageHosts).flatMap((hostname) => [
      {
        protocol: "https",
        hostname
      },
      {
        protocol: "http",
        hostname
      }
    ])
  }
};

export default nextConfig;

function parseCsv(value) {
  return (value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function hostnameFromUrl(value) {
  if (!value) {
    return "";
  }

  try {
    return new URL(value).hostname;
  } catch {
    return "";
  }
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}
