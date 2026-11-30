const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const ejs = require("ejs");
const { buildSeo } = require("../../src/config/seo");

test("every page receives the one canonical WebPage schema", () => {
  const seo = buildSeo({
    title: "About Us | Chawla Plywood",
    description: "About Chawla Plywood.",
    path: "/about-us",
    image: "/assets/images/banner/11.jpg",
  });

  assert.equal(seo.canonical, "http://localhost:3000/about-us");
  assert.equal(seo.schema["@type"], "WebPage");
  assert.equal(seo.schema.url, seo.canonical);
});

test("SEO fields must be explicit", () => {
  assert.throws(() => buildSeo({ path: "/about-us" }), /title, description, and path/);
});

test("optional SEO fields stay absent instead of falling back", () => {
  const seo = buildSeo({
    title: "Page | Chawla Plywood",
    description: "A page.",
    path: "/page",
  });

  assert.equal(seo.image, undefined);
  assert.equal(seo.schema.primaryImageOfPage, undefined);
  assert.equal(seo.robots, undefined);
  assert.equal(seo.type, undefined);
});

test("JSON-LD cannot break out of its script element", async () => {
  const html = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/partials/head.ejs"),
    {
      seo: {
        title: "Test",
        description: "Test",
        canonical: "https://example.com",
        siteName: "Chawla Plywood",
        schema: { "@type": "WebPage", name: "</script><script>alert(1)</script>" },
      },
    },
  );

  assert.doesNotMatch(html, /<\/script><script>alert\(1\)<\/script>/);
});
