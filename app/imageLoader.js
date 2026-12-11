const SIMA_PHOTO = /(goods-photos\.static1-sima-land\.com\/items\/[^/]+\/[^/]+)\/(\d+)\.jpg/;

export default function imageLoader({ src, width }) {
  const match = src && src.match(SIMA_PHOTO);
  if (!match) return src;
  const size = width > 400 ? 700 : 400;
  return src.replace(SIMA_PHOTO, `${match[1]}/${size}.jpg`);
}
