// The standalone HTML provides blob URLs for the same relative paths.
export function asset(path: string) {
  const files = (window as Window & { reefFiles?: Record<string, string> }).reefFiles;
  return files?.[path] ?? path;
}
