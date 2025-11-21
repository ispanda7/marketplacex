/**
 * Image utility functions
 */

/**
 * Check if image URL is from MinIO
 */
export function isMinIOUrl(url: string | null | undefined): boolean {
  if (!url) return false
  return url.includes('localhost:9000') || url.includes('minio')
}

/**
 * Get image props for Next.js Image component
 * Automatically sets unoptimized for MinIO URLs
 */
export function getImageProps(src: string, alt: string, props?: any) {
  return {
    src,
    alt,
    unoptimized: isMinIOUrl(src),
    ...props,
  }
}

