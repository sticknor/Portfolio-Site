/**
 * Featured studio video on /ingredients.
 * Set this to an Instagram post or reel permalink, for example
 * https://www.instagram.com/reel/XXXXXXXX/
 */
export const featuredInstagramUrl = "https://www.instagram.com/p/DgQnvD8hbK8/";

export const instagramProfileUrl = "https://www.instagram.com/sammytthebrave/";

/**
 * Airtable form that saves a recipe to the Ingredient Submissions table.
 * Embedded on /ingredients, so the static site needs no server or API key.
 */
export const recipeFormEmbedUrl =
  "https://airtable.com/embed/apptr77RaXLy74iuy/pagY2e9JdSMcpLvbi/form";

/** Airtable sign-up form for news about the book. */
export const mailingListUrl = "https://airtable.com/appFu4bKxcQWPoN69/shrcn5DC0q7QXYYxs";

/** Permalink of an Instagram post, reel, or IGTV video, or null. */
export function instagramPostUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.replace(/^www\./, "");
  if (host !== "instagram.com") return null;
  if (!/^\/(p|reel|tv)\/[^/]+\/?$/.test(url.pathname)) return null;
  url.search = "";
  url.hash = "";
  return url.toString();
}

const spread = (n, height) => ({
  title: `Ingredients Spread ${["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"][n]}`,
  description:
    n === 6
      ? "Four hand-painted pages, digitally scanned and combined into a gatefold book spread"
      : "Two hand-painted pages, digitally scanned and combined into a book spread",
  image: {
    src: `/ingredients/spread-${n}.jpg`,
    width: 3000,
    height,
  },
});

/** Used when the build has not yet refreshed these images from Airtable. */
export const fallbackGallery = {
  comic: [1, 2, 3, 4, 5, 6, 7, 8].map((n) =>
    spread(n, n === 6 ? 971 : 1941),
  ),
  photos: [
    {
      title: "Thanksgiving",
      description:
        "The narrative comic painting which sparked the idea to create Ingredients as a book",
      image: {
        src: "/ingredients/thanksgiving.jpg",
        width: 3000,
        height: 2338,
      },
    },
    {
      title: "Ingredients (WIP Documentation)",
      description:
        "A photograph of the studio wall, with the work-in-progress hand-painted pages displayed",
      image: {
        src: "/ingredients/studio-wall.jpg",
        width: 2250,
        height: 3000,
      },
    },
  ],
};
