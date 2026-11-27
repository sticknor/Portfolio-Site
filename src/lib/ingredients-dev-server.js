import { submitIngredient } from "./submit-ingredient.js";

function toWebRequest(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers)) {
        if (value == null) continue;
        headers.set(key, Array.isArray(value) ? value.join(", ") : String(value));
      }
      resolve(
        new Request(`http://127.0.0.1${req.url}`, {
          method: req.method,
          headers,
          body: Buffer.concat(chunks),
        }),
      );
    });
    req.on("error", reject);
  });
}

function handle(req, res, next) {
  const path = req.url?.split("?")[0];
  if (req.method !== "POST" || path !== "/api/ingredients") return next();
  toWebRequest(req)
    .then((request) => submitIngredient(request))
    .then((result) => {
      res.statusCode = result.status;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(result.body));
    })
    .catch((err) => {
      console.error(err);
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ ok: false, error: "Could not save your recipe." }));
    });
}

function attach(middlewares) {
  middlewares.stack.unshift({ route: "", handle });
}

/** Serves POST /api/ingredients during astro dev and astro preview. */
export function ingredientsApi() {
  return {
    name: "ingredients-api",
    configureServer(server) {
      return () => attach(server.middlewares);
    },
    configurePreviewServer(server) {
      attach(server.middlewares);
    },
  };
}
