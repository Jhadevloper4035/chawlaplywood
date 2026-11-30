const assert = require("node:assert/strict");
const test = require("node:test");
const SeoMeta = require("../../src/models/SeoMeta");

test("SeoMeta stores explicit SEO for one page path", async () => {
  const seoMeta = new SeoMeta({
    pagePath: "/about-us",
    title: "About Us | Chawla Plywood",
    description: "Learn about Chawla Plywood.",
    keywords: "Chawla Plywood, about us",
    image: "/assets/images/banner/11.jpg",
  });

  await seoMeta.validate();
  assert.equal(seoMeta.pagePath, "/about-us");
});

test("SeoMeta requires a page path, title, and description", async () => {
  const seoMeta = new SeoMeta({});

  await assert.rejects(seoMeta.validate(), (error) => Boolean(
    error.errors.pagePath
    && error.errors.title
    && error.errors.description
  ));
});
