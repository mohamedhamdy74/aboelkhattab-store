'use client';

export default function imageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  if (src.startsWith('https://res.cloudinary.com/') && src.includes('/image/upload/')) {
    const [prefix, rest] = src.split('/image/upload/');
    const params = ['f_auto', 'c_limit', `w_${width}`, `q_${quality || 'auto'}`].join(',');
    return `${prefix}/image/upload/${params}/${rest}`;
  }

  if (src.startsWith('data:') || src.startsWith('blob:')) {
    return src;
  }

  const separator = src.includes('?') ? '&' : '?';
  return `${src}${separator}w=${width}&q=${quality || 75}`;
}
