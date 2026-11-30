const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const products = require("../../src/data/merinoLaminates.json");

test("the Merino import contains unique products with local embedded images", () => {
  assert.equal(products.length, 713);
  assert.equal(new Set(products.map((product) => product.slug)).size, products.length);
  assert.ok(products.every((product) => product.designCode && product.title && product.category === "Laminates"));
  assert.ok(products.every((product) => JSON.stringify(product.images) === JSON.stringify(product.image ? [product.image] : [])));
  assert.ok(products.every((product) => product.seo.image === product.image));

  const productsWithImages = products.filter((product) => product.image);
  assert.equal(productsWithImages.length, 712);
  assert.ok(productsWithImages.every((product) => path.extname(product.image) === ".webp"));
  assert.ok(productsWithImages.every((product) => fs.existsSync(path.join(__dirname, "../../public", product.image))));
  assert.ok(productsWithImages.every((product) => {
    const image = fs.readFileSync(path.join(__dirname, "../../public", product.image));
    return image.subarray(0, 4).toString("ascii") === "RIFF"
      && image.subarray(8, 12).toString("ascii") === "WEBP";
  }));
});
