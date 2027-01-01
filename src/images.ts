export const img = (src: string, width: number) =>
  `/.netlify/images?url=${encodeURIComponent(src)}&w=${width}&q=75`;
