export const upscaleCover = (url?: string, size = 300) =>
  url ? url.replace(/\/\d+x\d+bb\//, `/${size}x${size}bb/`) : undefined;