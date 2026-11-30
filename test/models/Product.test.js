const assert = require("node:assert/strict");
const test = require("node:test");
const Product = require("../../src/models/Product");
const products = require("../../src/data/merinoLaminates.json");

test("Product validates an imported product record", async () => {
  const product = new Product(products[0]);

  await product.validate();

  assert.equal(product.slug, products[0].slug);
  assert.deepEqual(product.specs[0], products[0].specs[0]);
  assert.equal(product.seo.title, products[0].seo.title);
});

test("Product requires its core identity and SEO fields", async () => {
  const product = new Product({});

  await assert.rejects(product.validate(), (error) => Boolean(
    error.errors.designCode
    && error.errors.slug
    && error.errors.title
    && error.errors.brand
    && error.errors.category
    && error.errors.seo
  ));
});
