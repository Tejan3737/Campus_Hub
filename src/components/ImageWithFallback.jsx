const FALLBACK_IMAGES = {
  event: "/images/event-placeholder.svg",
  marketplace: "/images/marketplace-placeholder.svg",
  "lost-found": "/images/lost-found-placeholder.svg",
  skill: "/images/skill-placeholder.svg",
};

export function ImageWithFallback({
  src,
  alt = "",
  fallbackType = "event",
  ...imageProps
}) {
  const fallbackSrc = FALLBACK_IMAGES[fallbackType] || FALLBACK_IMAGES.event;
  const imageSrc = typeof src === "string" && src.trim() ? src : fallbackSrc;

  return (
    <img
      loading="lazy"
      decoding="async"
      {...imageProps}
      src={imageSrc}
      alt={alt}
      onError={(event) => {
        if (event.currentTarget.getAttribute("src") !== fallbackSrc) {
          event.currentTarget.src = fallbackSrc;
        }
      }}
    />
  );
}
