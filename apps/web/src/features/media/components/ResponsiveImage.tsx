import React from "react";
import Image from "next/image";

export interface ResponsiveImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
}

export const ResponsiveImage: React.FC<ResponsiveImageProps> = ({
  src,
  alt,
  width = 800,
  height = 500,
  className = "",
  priority = false,
}) => {
  // If static local asset or external URL
  if (src.startsWith("/") || src.startsWith("http")) {
    return (
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        className={`object-cover rounded-md ${className}`}
      />
    );
  }

  // CDN media rendition
  const cdnBase = process.env.MEDIA_CDN_BASE_URL || "";
  const fullSrc = cdnBase ? `${cdnBase}/${src}` : `/${src}`;

  return (
    <Image
      src={fullSrc}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      className={`object-cover rounded-md ${className}`}
    />
  );
};
