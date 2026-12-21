// Listing photos come from Pexels (the demo homes) or Cloudinary (uploads),
// and both send a smaller copy of a photo when the link asks for one. Other
// links are used as they are.

// The link for a copy of the photo `width` pixels wide (never wider than
// the original), or null if its host can't make one.
function resized(url, width) {
  let link;
  try {
    link = new URL(url);
  } catch {
    return null;
  }
  if (link.hostname === "images.pexels.com") {
    link.searchParams.set("auto", "compress");
    link.searchParams.set("cs", "tinysrgb");
    link.searchParams.set("w", String(width));
    link.searchParams.delete("h");
    link.searchParams.delete("dpr");
    return link.toString();
  }
  if (link.hostname === "res.cloudinary.com" && link.pathname.includes("/image/upload/")) {
    // c_limit: no wider than the original; q_auto, f_auto: Cloudinary picks
    // the quality and the format (e.g. WebP) for the browser.
    link.pathname = link.pathname.replace("/image/upload/", `/image/upload/c_limit,w_${width},q_auto,f_auto/`);
    return link.toString();
  }
  return null;
}

// An <img>'s src, srcSet and sizes: the browser loads the smallest copy
// that's sharp for the space it has (`sizes`) on its screen.
export function photo(url, widths, sizes) {
  const copies = widths.map((width) => [resized(url, width), width]);
  if (copies.some(([link]) => !link)) return { src: url };
  return {
    src: copies[0][0],
    srcSet: copies.map(([link, width]) => `${link} ${width}w`).join(", "),
    sizes,
  };
}

// A small picture's src: one copy `width` pixels wide, enough to cover its
// box on sharp screens too.
export function thumbnail(url, width) {
  return { src: resized(url, width) ?? url };
}

// A profile photo (shown at 88px at most), or the stand-in if there's none.
export function avatar(url) {
  return thumbnail(url || "/noavatar.jpg", 200);
}
