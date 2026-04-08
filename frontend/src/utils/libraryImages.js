const REALISTIC_LIBRARY_FALLBACKS = [
  "https://images.pexels.com/photos/590493/pexels-photo-590493.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/1370295/pexels-photo-1370295.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/1290141/pexels-photo-1290141.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/3747468/pexels-photo-3747468.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/256455/pexels-photo-256455.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/167832/pexels-photo-167832.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/3747511/pexels-photo-3747511.jpeg?auto=compress&cs=tinysrgb&w=1200",
];

const CURATED_LIBRARY_IMAGES = {
  "OU College of Engineering (OUCE) Central Library": [
    "https://images.pexels.com/photos/3747507/pexels-photo-3747507.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/1370295/pexels-photo-1370295.jpeg?auto=compress&cs=tinysrgb&w=1200",
  ],
  "Vasavi College of Engineering Central Library": [
    "https://images.pexels.com/photos/3747486/pexels-photo-3747486.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/256541/pexels-photo-256541.jpeg?auto=compress&cs=tinysrgb&w=1200",
  ],
  "JNTUH College of Engineering Central Library": [
    "https://jntuh.ac.in/images/university_library.jpg",
    "https://images.pexels.com/photos/3747468/pexels-photo-3747468.jpeg?auto=compress&cs=tinysrgb&w=1200",
  ],
  "CBIT Hyderabad Central Library": [
    "https://library.cbit.ac.in/images/2021-Lib.Phots/LibFront.jpg",
    "https://images.pexels.com/photos/590493/pexels-photo-590493.jpeg?auto=compress&cs=tinysrgb&w=1200",
  ],
  "MGIT Central Library": [
    "https://mgit.ac.in/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-19-at-11.59.56-AM.jpeg",
    "https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg?auto=compress&cs=tinysrgb&w=1200",
  ],
  "GRIET Central Library": [
    "https://images.pexels.com/photos/3747500/pexels-photo-3747500.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/1290141/pexels-photo-1290141.jpeg?auto=compress&cs=tinysrgb&w=1200",
  ],
  "IIIT Hyderabad Central Library": [
    "https://images.pexels.com/photos/3747574/pexels-photo-3747574.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/256455/pexels-photo-256455.jpeg?auto=compress&cs=tinysrgb&w=1200",
  ],
  "Knowledge Hub Library": [
    "https://images.pexels.com/photos/3747532/pexels-photo-3747532.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/3747498/pexels-photo-3747498.jpeg?auto=compress&cs=tinysrgb&w=1200",
  ],
  "Paper & Pixel Library": [
    "https://images.pexels.com/photos/3747517/pexels-photo-3747517.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "https://images.pexels.com/photos/3747485/pexels-photo-3747485.jpeg?auto=compress&cs=tinysrgb&w=1200",
  ],
};

const sanitizeName = (value) => String(value || "").trim();

const hasInvalidPlaceholderImage = (value) => {
  const normalized = String(value || "").trim();

  return (
    !normalized ||
    normalized === "1200x675" ||
    normalized === "featured" ||
    normalized.includes("photo-1507842217343") ||
    normalized.includes("picsum.photos")
  );
};

const buildSeed = (library, imageSeed = 0) => {
  if (typeof imageSeed === "number") {
    return imageSeed;
  }

  return String(library?._id || library?.name || "library")
    .split("")
    .reduce((sum, char) => sum + char.charCodeAt(0), 0);
};

const getCuratedImages = (library) => {
  const name = sanitizeName(library?.name);
  if (CURATED_LIBRARY_IMAGES[name]) {
    return CURATED_LIBRARY_IMAGES[name];
  }

  return null;
};

export const getLibraryImageCandidates = (library, imageSeed = 0) => {
  const curated = getCuratedImages(library);
  if (curated) {
    return curated;
  }

  if (!hasInvalidPlaceholderImage(library?.coverImage)) {
    return [library.coverImage];
  }

  const seed = buildSeed(library, imageSeed);
  const rotatedFallbacks = REALISTIC_LIBRARY_FALLBACKS.map(
    (_image, index) => REALISTIC_LIBRARY_FALLBACKS[(index + seed) % REALISTIC_LIBRARY_FALLBACKS.length]
  );

  return rotatedFallbacks;
};
