import images from "@/lib/images.json";

export type ImageName = keyof typeof images;

type Props = {
  name: ImageName;
  sizes: string;
  alt: string;
  loading?: "lazy" | "eager";
  className?: string;
};

const FORMATS = [
  ["avif", "image/avif"],
  ["webp", "image/webp"],
] as const;

export function imageSet(name: ImageName, ext: string): string {
  return images[name].widths.map((w) => `/img/${name}-${w}.${ext} ${w}w`).join(", ");
}

export function Picture({ name, sizes, alt, loading = "lazy", className }: Props) {
  const { widths, extract } = images[name];
  const largest = widths[widths.length - 1] ?? extract.width;
  const height = Math.round((largest * extract.height) / extract.width);
  return (
    <picture className={className}>
      {FORMATS.map(([ext, type]) => (
        <source key={ext} type={type} srcSet={imageSet(name, ext)} sizes={sizes} />
      ))}
      <img
        src={`/img/${name}-${largest}.jpg`}
        srcSet={imageSet(name, "jpg")}
        sizes={sizes}
        width={largest}
        height={height}
        alt={alt}
        loading={loading}
        decoding="async"
      />
    </picture>
  );
}
