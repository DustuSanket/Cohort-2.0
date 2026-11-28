/**
 * Appends ImageKit optimization parameters for faster rendering.
 */
export function getOptimizedImageUrl(url, width = 800) {
  if (!url) return "";
  if (!url.includes("ik.imagekit.io")) return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}tr=w-${width},q-80,f-auto`;
}
