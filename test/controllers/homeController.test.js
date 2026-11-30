const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const ejs = require("ejs");

const {
  index,
  blogs,
  brandsPage,
  contact,
  greenply,
  merino,
  merinoLaminates,
  merinoPanels,
  merinoSolidSurfaces,
  merinoFabwood,
  actionTesa,
  centuryPly,
  centuryLaminates,
  centuryVeneers,
  centuryDoors,
  greenlam,
  greenlamLaminates,
  greenlamMfc,
  crossbond,
  crossbondFiberboards,
  crossbondValueAddedBoards,
  crossbondChipboard,
  products,
  productDetail,
} = require("../../src/controllers/homeController");
const footerData = require("../../src/data/footerData");

test("the home Visit Us section includes the experience center video and link", async () => {
  let rendered;

  index({}, { render: (...args) => { rendered = args; } });
  const html = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/pages/index.ejs"),
    rendered[1],
  );

  assert.match(html, /class="visit-us__video"/);
  assert.match(html, /src="https:\/\/www\.youtube-nocookie\.com\/embed\/thcLf827YlE\?rel=0"/);
  assert.match(html, /Visit Experience Center/);
  assert.match(html, /https:\/\/maps\.app\.goo\.gl\/oeSMJFmzgbNGwAAi6/);
});

test("the Blogs header link renders the material guide page", async () => {
  let rendered;

  blogs({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].view, "pages/blogs/main");
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/news");

  const html = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/pages/blogs/main.ejs"),
    rendered[1],
  );

  assert.match(html, /MDF vs HDHMR: How to Choose the Right Board for Your Interior Project/);
  assert.match(html, /Top Searches/);
  assert.match(html, /Latest Blogs/);
  assert.equal((html.match(/<article id=/g) || []).length, 5);
  assert.match(html, /href="\/products"/);
});

test("product slugs render their own SEO and missing products return 404", () => {
  let rendered;

  productDetail(
    { params: { slug: "greenply-platinum-plywood" } },
    { render: (...args) => { rendered = args; } },
    assert.fail,
  );

  const [, { seo }] = rendered;
  assert.equal(seo.title, "Greenply Platinum Plywood | Chawla Plywood");
  assert.equal(seo.canonical, "http://localhost:3000/product/greenply-platinum-plywood");
  assert.equal(seo.schema["@type"], "WebPage");
  assert.equal(seo.schema.url, seo.canonical);

  let error;
  productDetail(
    { params: { slug: "missing-product" } },
    {},
    (nextError) => { error = nextError; },
  );

  assert.equal(error.statusCode, 404);
});

test("the product list paginates and filters imported Merino laminates", () => {
  let rendered;

  products({ query: {} }, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].products.length, 24);
  assert.equal(rendered[1].products[0].slug, "10002-mangfall-beech");
  assert.equal(rendered[1].pagination.totalProducts, 713);
  assert.equal(rendered[1].pagination.totalPages, 30);
  assert.equal(rendered[1].pagination.nextUrl, "/products?page=2");
  assert.equal(rendered[1].seo.schema["@type"], "WebPage");

  products({
    query: {
      brand: "Merino",
      category: "Laminates",
      subcategory: "Acrylic Laminates",
      finish: "Ultra Gloss Ultra Gloss 1220 X 2440 4' X 8'",
      colour: "Blue",
    },
  }, { render: (...args) => { rendered = args; } });
  assert.deepEqual(rendered[1].filterGroups.map((group) => group.key), [
    "brand", "category", "subcategory", "finish", "colour",
  ]);
  assert.ok(rendered[1].products.every((product) => (
    product.brand === "Merino"
    && product.category === "Laminates"
    && product.productFamilies.includes("Acrylic Laminates")
    && product.finishes.includes("Ultra Gloss Ultra Gloss 1220 X 2440 4' X 8'")
    && product.colours.includes("Blue")
  )));
  assert.ok(rendered[1].products.length <= 24);
  assert.match(rendered[1].seo.canonical, /brand=Merino/);
  assert.match(rendered[1].seo.canonical, /subcategory=Acrylic\+Laminates/);
  assert.match(rendered[1].seo.canonical, /colour=Blue/);

  productDetail(
    { params: { slug: "10002-mangfall-beech" } },
    { render: (...args) => { rendered = args; } },
    assert.fail,
  );

  assert.equal(rendered[1].product.designCode, "10002");
  assert.equal(rendered[1].seo.title, "10002 Mangfall Beech | Chawla Plywood");
});

test("category and subcategory product URLs constrain the product list", async () => {
  let rendered;
  const response = { render: (...args) => { rendered = args; } };

  products({ params: { categorySlug: "laminates" }, query: {} }, response, assert.fail);
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/products/laminates");
  assert.ok(rendered[1].products.every((product) => product.category === "Laminates"));

  products({ params: { categorySlug: "laminates", subCategorySlug: "merinolam" }, query: {} }, response, assert.fail);
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/products/laminates/merinolam");
  assert.ok(rendered[1].products.every((product) => product.productFamilies.includes("Merinolam")));

  products({ params: { categorySlug: "laminates", subCategorySlug: "calplus" }, query: {} }, response, assert.fail);
  const calplusHtml = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/pages/products.ejs"),
    rendered[1],
  );
  assert.ok(rendered[1].products.every((product) => product.productFamilies.includes("Calplus")));
  assert.match(calplusHtml, /all-products__filters/);
  assert.match(calplusHtml, /all-products__sidebar/);
  assert.doesNotMatch(calplusHtml, /offcanvas/);
  assert.match(calplusHtml, /all-products__toolbar/);
  assert.match(calplusHtml, /Showing 1–24 of \d+ products/);
  assert.match(calplusHtml, /action="\/products\/laminates\/calplus"/);
  assert.match(calplusHtml, /all-products__grid--four-columns/);
  assert.match(calplusHtml, /\/assets\/images\/banner\/mikasa-products-banner\.jpg/);

  let error;
  products(
    { params: { categorySlug: "unknown" }, query: {} },
    response,
    (nextError) => { error = nextError; },
  );
  assert.equal(error.statusCode, 404);
});

test("product cards keep the product code badge and family", async () => {
  const cardHtml = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/partials/product-card.ejs"),
    {
      product: {
        slug: "10002-mangfall-beech",
        title: "Mangfall Beech",
        category: "Laminates",
        image: "/uploads/products/10002-mangfall-beech.webp",
        alt: "10002 - Mangfall Beech",
        designCode: "10002",
        productFamilies: ["Merinolam", "Merinolam Postforming"],
        finishes: ["Suede"],
      },
    },
  );

  assert.match(cardHtml, /finish-card__tag finish-card__code">10002<\/span>/);
  assert.match(cardHtml, /Mangfall Beech -\s*<span>Merinolam, Merinolam Postforming<\/span>/);
});

test("Merino links its laminate route to the product list", async () => {
  let rendered;

  brandsPage({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].view, "pages/brands");
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brands");
  const brandsHtml = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  ["Merino", "Greenply", "Action Tesa", "Greenlam", "CenturyPly", "Crossbond"].forEach((brand) => {
    assert.ok(brandsHtml.includes(brand));
  });
  assert.match(brandsHtml, /id="enquiryModal"/);
  assert.match(brandsHtml, /placeholder="Your Name"/);
  assert.match(brandsHtml, /data-bs-target="#enquiryModal"/);

  contact({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].view, "pages/contact-us");
  const contactHtml = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  ["Explore materials in person.", "8A-9A, Basai Road, Gurgaon, Haryana 122001", "Let's Get Start With Us.", "contact-desk-banner.jpg"].forEach((item) => {
    assert.ok(contactHtml.includes(item));
  });

  greenply({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].view, "pages/brand/greenply/main");
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brand/greenply");
  const greenplyHtml = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  ["Plywood &amp; Blockboard", "Doors", "Veneers", "MDF and Board", "Speciality Plywood", "PVC", "Laminate Wooden Flooring"].forEach((category) => {
    assert.ok(greenplyHtml.includes(category));
  });

  merino({}, { render: (...args) => { rendered = args; } });

  const [layout, { seo, view }] = rendered;
  assert.equal(layout, "public/layouts/main");
  assert.equal(view, "pages/brand/merino/main");
  assert.equal(seo.canonical, "http://localhost:3000/brand/merino");

  const html = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/layouts/main.ejs"),
    { seo, view, footerData },
  );
  assert.match(html, /<h1[^>]*>Merino<\/h1>/);
  assert.match(html, /Fabwood HFSS/);
  assert.match(html, /href="\/brand\/merino\/laminate"/);
  assert.match(html, /href="\/brand\/merino\/panel"/);
  assert.match(html, /href="\/brand\/merino\/solid-surface"/);
  assert.match(html, /href="\/brand\/merino\/fabwood"/);

  merinoLaminates({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].view, "pages/brand/merino/category/laminate/main");
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brand/merino/laminate");
  const laminateHtml = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  ["/products/laminates/calplus", "/products/laminates/acrylic-laminates", "/products/laminates/merinolam", "/products/laminates/merinolam-postforming"].forEach((url) => {
    assert.ok(laminateHtml.includes(url));
  });

  [merinoPanels, merinoSolidSurfaces, merinoFabwood].forEach((controller) => {
    controller({}, { render: (...args) => { rendered = args; } });
    assert.match(rendered[1].view, /^pages\/brand\/merino\/category\/.+\/main$/);
  });

  merinoPanels({}, { render: (...args) => { rendered = args; } });
  const panelHtml = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  ["Hi-Gloss PU+ Panels", "Matt Meister", "Ply Meister", "Merinova", "Merino Marine Board", "Merino Senses", "Post Laminated Panels"].forEach((category) => {
    assert.ok(panelHtml.includes(category));
  });

  merinoSolidSurfaces({}, { render: (...args) => { rendered = args; } });
  const solidSurfaceHtml = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  assert.ok(solidSurfaceHtml.includes("Merino Hanex"));

  actionTesa({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].view, "pages/brand/action-tesa/main");
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brand/action-tesa");

  [centuryPly, centuryLaminates, centuryVeneers, centuryDoors].forEach((controller) => {
    controller({}, { render: (...args) => { rendered = args; } });
    assert.match(rendered[1].view, /^pages\/brand\/centuryply(?:\/category\/.+)?\/main$/);
  });

  centuryLaminates({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brand/centuryply/centurylaminates");
  const centuryLaminatesHtml = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  ["Lookbook – 1mm Laminates", "Starline – 0.8mm Laminates", "LinerPro – 0.72mm &amp; 0.8mm Laminates", "Magnum Collection"].forEach((category) => {
    assert.ok(centuryLaminatesHtml.includes(category));
  });

  centuryVeneers({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brand/centuryply/centuryveneers");
  const centuryVeneersHtml = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  ["NatzuraWoods – Natural Veneers", "SenzuraStyles – Reconstituted Veneers"].forEach((category) => {
    assert.ok(centuryVeneersHtml.includes(category));
  });

  centuryDoors({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brand/centuryply/centurydoors");
  const centuryDoorsHtml = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  ["Flush Doors", "Panel Moulded Doors", "Decorative Doors"].forEach((category) => {
    assert.ok(centuryDoorsHtml.includes(category));
  });

  greenlam({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].view, "pages/brand/greenlam/main");
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brand/greenlam");

  greenlamLaminates({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].view, "pages/brand/greenlam/category/laminates/main");
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brand/greenlam/laminates");

  greenlamMfc({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].view, "pages/brand/greenlam/category/mfc/main");
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brand/greenlam/mfc");
  const mfcHtml = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  ["MFC Core", "MFC Core+", "MFC HMR"].forEach((category) => {
    assert.ok(mfcHtml.includes(category));
  });

  crossbond({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].view, "pages/brand/crossbond/main");
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brand/crossbond");
  assert.ok(footerData.brands.some((brand) => brand.href === "/brand/crossbond"));

  crossbondFiberboards({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].view, "pages/brand/crossbond/category/fiberboards/main");
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brand/crossbond/fiberboards");
  const fiberBoardsHtml = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  ["MDF BOARD", "CARB MDF", "HDMR-MAX", "BOILTOUGH BWP-HDF-FR"].forEach((category) => {
    assert.ok(fiberBoardsHtml.includes(category));
  });

  crossbondValueAddedBoards({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].view, "pages/brand/crossbond/category/valueaddedboards/main");
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brand/crossbond/valueaddedboards");
  const valueAddedBoardsHtml = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  ["CRYSTAL UV GLOSS PANELS", "UHD ACRYLIC PANELS", "FEATHER TOUCH MATT PANELS"].forEach((category) => {
    assert.ok(valueAddedBoardsHtml.includes(category));
  });

  crossbondChipboard({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].view, "pages/brand/crossbond/category/chipboard/main");
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brand/crossbond/chipboard");
  const chipBoardHtml = await ejs.renderFile(
    path.join(__dirname, "../../src/views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  assert.ok(chipBoardHtml.includes("PARTICLE BOARD"));
});
