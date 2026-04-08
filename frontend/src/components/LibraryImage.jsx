import { useMemo, useState } from "react";
import { getLibraryImageCandidates } from "../utils/libraryImages.js";

export default function LibraryImage({
  library,
  imageSeed = 0,
  alt,
  className = "",
  imageClassName = "",
  overlayClassName = "",
  priority = false,
  children,
}) {
  const candidates = useMemo(() => getLibraryImageCandidates(library, imageSeed), [library, imageSeed]);
  const [imageIndex, setImageIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {!loaded ? <div className="skeleton absolute inset-0" /> : null}
      <img
        src={candidates[imageIndex]}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setLoaded(false);
          setImageIndex((current) => Math.min(current + 1, candidates.length - 1));
        }}
        className={`h-full w-full object-cover transition duration-500 ${loaded ? "opacity-100" : "opacity-0"} ${imageClassName}`}
      />
      <div className={`absolute inset-0 ${overlayClassName}`} />
      {children ? <div className="absolute inset-0">{children}</div> : null}
    </div>
  );
}
