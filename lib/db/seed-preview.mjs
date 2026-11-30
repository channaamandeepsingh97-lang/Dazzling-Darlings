/**
 * Explicit, idempotent development seed. Never run automatically on startup.
 * All products/prices are samples. Real merchant data must replace them at launch.
 */
import pg from "pg";

if (process.env.NODE_ENV === "production") {
  throw new Error("Preview sample seeding is disabled in production.");
}
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const edits = [
  ["all", "The complete edit", "Small details. Endless possibilities."],
  ["new-in", "New In", "The latest objects of affection."],
  ["bestsellers", "The Darling Favourites", "Meet the signature selection."],
  ["waterproof-jewellery", "The Waterproof Edit", "A future collection. Water-resistance claims await confirmation."],
  ["hoops-huggies", "Hoops & Huggies", "A little curve. A lot of character."],
  ["necklaces", "Necklaces", "Close to your heart. Entirely your own."],
  ["stainless-steel-jewellery", "The Steel Edit", "Proposed material collection. Specifications await confirmation."],
  ["stainless-steel-necklaces", "The Steel Necklace Edit", "Material details to be confirmed."],
  ["18k-gold-plated-jewellery", "The Gold-Tone Edit", "Plating specifications to be confirmed."],
  ["minimalist-jewellery", "The Minimalist Edit", "Less, but considered."],
  ["stud-earrings", "Stud Earrings", "The smallest statement."],
  ["earrings", "Earrings", "Frame your everyday."],
  ["pearl-jewellery", "The Pearl-Inspired Edit", "Soft forms. Quiet impact."],
  ["daily-wear-jewellery", "Daily Wear", "For your own kind of everyday."],
  ["office-wear-jewellery", "The Nine-to-Whenever Edit", "Considered details for the working day."],
  ["stacking-rings", "Stacking Rings", "One is a beginning."],
  ["layered-necklaces", "Layered Necklaces", "Your story, in layers."],
  ["ear-stacks", "Ear Stacks", "Compose something personal."],
  ["bracelets", "Bracelets", "A beautiful turn of the wrist."],
  ["rings", "Rings", "Little sculptures for your hands."],
  ["sets", "Sets & Stacks", "A conversation between pieces."],
  ["gifts", "Gifts for Her", "A small thing. A thoughtful gesture."],
].map(([handle, title, subtitle]) => ({ handle, title, subtitle }));

const families = [
  ["hoops", "Earrings", ["The Everyday Hoops", "The Sculpted Huggies", "The Oval Hoops", "The Petite Hoops"], ["earrings", "hoops-huggies", "ear-stacks"]],
  ["necklace", "Necklaces", ["The Fine Line Necklace", "The Pendant No. 01", "The Layering Chain", "The Figaro Necklace"], ["necklaces", "layered-necklaces"]],
  ["ring", "Rings", ["The Soft Curve Ring", "The Ribbon Ring", "The Signet No. 01", "The Double Line Ring"], ["rings", "stacking-rings"]],
  ["bracelet", "Bracelets", ["The Open Cuff", "The Delicate Bracelet", "The Everyday Bangle", "The Link Bracelet"], ["bracelets"]],
  ["studs", "Earrings", ["The Droplet Studs", "The Petite Sphere Studs", "The Folded Studs", "The Arc Studs"], ["earrings", "stud-earrings", "ear-stacks"]],
  ["pearl", "Necklaces", ["The Single Pearl Study", "The Pearl Drop Necklace", "The Irregular Pearl Study", "The Pearl Layer"], ["necklaces", "pearl-jewellery", "layered-necklaces"]],
];
const products = families.flatMap(([kind, type, names, collections], familyIndex) =>
  names.map((name, index) => ({
    handle: name.toLowerCase().replaceAll(".", "").replaceAll(" ", "-"),
    name, type,
    price: [890, 1190, 1490, 990][index] + familyIndex * 100,
    finish: index === 2 ? "Silver tone" : "Gold tone",
    description: "A considered silhouette from the Dazzling Darlings preview collection. This is a sample design, not a verified item for sale. The displayed price is illustrative. Materials, dimensions, plating, availability and care details require owner confirmation before launch.",
    collections: ["all", "daily-wear-jewellery", "minimalist-jewellery", ...collections, ...(index < 2 ? ["new-in"] : ["bestsellers"]), ...(index === 0 ? ["office-wear-jewellery", "gifts"] : [])],
    imageKind: kind, isSample: true,
  })),
);
const client = await pool.connect();
try {
  await client.query("BEGIN");
  await client.query(
    "INSERT INTO collections (handle,title,subtitle) SELECT handle,title,subtitle FROM jsonb_to_recordset($1::jsonb) AS x(handle text,title text,subtitle text) ON CONFLICT (handle) DO NOTHING",
    [JSON.stringify(edits)],
  );
  await client.query(
    'INSERT INTO products (handle,name,type,price,finish,description,collections,image_kind,is_sample) SELECT handle,name,type,price,finish,description,collections,"imageKind","isSample" FROM jsonb_to_recordset($1::jsonb) AS x(handle text,name text,type text,price integer,finish text,description text,collections text[],"imageKind" text,"isSample" boolean) ON CONFLICT (handle) DO NOTHING',
    [JSON.stringify(products)],
  );
  await client.query("COMMIT");
  process.stdout.write("Preview seed complete: 24 sample designs, 22 collection edits. Existing rows were preserved.\n");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
