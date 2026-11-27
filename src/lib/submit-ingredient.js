const BASE_ID = "apptr77RaXLy74iuy";
const TABLE_NAME = "Ingredient Submissions";
const PHOTO_FIELD = "fldQeVGmFR8vvOw9X";
const MAX_PHOTO_BYTES = 4_500_000;
const PHOTO_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function json(status, body) {
  return { status, body };
}

/**
 * Create one Ingredient Submissions record from a multipart form request.
 * Photo bytes are uploaded to the attachment field when present.
 * Requires AIRTABLE_API_KEY in the server environment. The key is never sent
 * to the browser.
 */
export async function submitIngredient(request) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return json(400, { ok: false, error: "Could not read the form." });
  }

  if (String(form.get("company") || "").trim()) {
    return json(200, { ok: true });
  }

  const name = String(form.get("name") || "").trim();
  const email = String(form.get("email") || "").trim();
  const dish = String(form.get("dish") || "").trim();
  const recipe = String(form.get("recipe") || "").trim();

  if (!name || !email || !dish || !recipe) {
    return json(400, {
      ok: false,
      error: "Name, email, dish name, and recipe are required.",
    });
  }
  if (name.length > 200 || email.length > 200 || dish.length > 200 || recipe.length > 8000) {
    return json(400, { ok: false, error: "One of the fields is too long." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json(400, { ok: false, error: "Enter a valid email address." });
  }

  const photo = form.get("photo");
  const hasPhoto = photo && typeof photo.arrayBuffer === "function" && photo.size > 0;
  if (hasPhoto) {
    if (photo.size > MAX_PHOTO_BYTES) {
      return json(400, { ok: false, error: "Photo must be under 4 MB." });
    }
    if (photo.type && !PHOTO_TYPES.has(photo.type)) {
      return json(400, {
        ok: false,
        error: "Photo must be a JPEG, PNG, WebP, or GIF.",
      });
    }
  }

  const fields = { Name: name, Email: email, "Dish Name": dish, Recipe: recipe };

  const key = process.env.AIRTABLE_API_KEY;
  if (!key) {
    return json(500, {
      ok: false,
      error: "Airtable is not configured on this server.",
    });
  }

  const created = await fetch(
    `https://api.airtable.com/v0/${BASE_ID}/${encodeURIComponent(TABLE_NAME)}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ records: [{ fields }] }),
    },
  );
  if (!created.ok) {
    console.error("Airtable create failed", created.status);
    return json(502, { ok: false, error: "Could not save your recipe." });
  }

  const payload = await created.json();
  const recordId = payload.records?.[0]?.id;
  if (hasPhoto && recordId) {
    const filename = String(photo.name || "photo.jpg")
      .replace(/[^\w.\-]+/g, "_")
      .slice(-80);
    const uploaded = await fetch(
      `https://content.airtable.com/v0/${BASE_ID}/${recordId}/${encodeURIComponent(PHOTO_FIELD)}/uploadAttachment`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contentType: photo.type || "image/jpeg",
          filename: filename || "photo.jpg",
          file: Buffer.from(await photo.arrayBuffer()).toString("base64"),
        }),
      },
    );
    if (!uploaded.ok) {
      console.error("Airtable photo upload failed", uploaded.status);
      return json(502, {
        ok: false,
        error: "Your recipe was saved, but the photo did not upload.",
      });
    }
  }

  return json(200, { ok: true });
}
