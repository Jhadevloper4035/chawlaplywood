const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const ejs = require("ejs");

const {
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
  productDetail,
} = require("./homeController");
const footerData = require("../config/footerData");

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

  let error;
  productDetail(
    { params: { slug: "missing-product" } },
    {},
    (nextError) => { error = nextError; },
  );

  assert.equal(error.statusCode, 404);
});

test("Merino links its laminate route to the product list", async () => {
  let rendered;

  brandsPage({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].view, "pages/brands");
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brands");
  const brandsHtml = await ejs.renderFile(
    path.join(__dirname, "../views/public/layouts/main.ejs"),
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
    path.join(__dirname, "../views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  ["Explore materials in person.", "8A-9A, Basai Road, Gurgaon, Haryana 122001", "Let's Get Start With Us.", "contact-desk-banner.jpg"].forEach((item) => {
    assert.ok(contactHtml.includes(item));
  });

  greenply({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].view, "pages/brand/greenply/main");
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brand/greenply");
  const greenplyHtml = await ejs.renderFile(
    path.join(__dirname, "../views/public/layouts/main.ejs"),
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
    path.join(__dirname, "../views/public/layouts/main.ejs"),
    { seo, view, footerData },
  );
  assert.match(html, /<h1[^>]*>Merino<\/h1>/);
  assert.match(html, /Fabwood HFSS/);
  assert.match(html, /href="\/brand\/merino\/laminate"/);
  assert.match(html, /href="\/brand\/merino\/panel"/);
  assert.match(html, /href="\/brand\/merino\/solid-surface"/);
  assert.match(html, /href="\/brand\/merino\/fabwood"/);

  merinoLaminates({}, { redirect: (...args) => { rendered = args; } });
  assert.deepEqual(rendered, ["/products"]);

  [merinoPanels, merinoSolidSurfaces, merinoFabwood].forEach((controller) => {
    controller({}, { render: (...args) => { rendered = args; } });
    assert.match(rendered[1].view, /^pages\/brand\/merino\/category\/.+\/main$/);
  });

  merinoPanels({}, { render: (...args) => { rendered = args; } });
  const panelHtml = await ejs.renderFile(
    path.join(__dirname, "../views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  ["Hi-Gloss PU+ Panels", "Matt Meister", "Ply Meister", "Merinova", "Merino Marine Board", "Merino Senses", "Post Laminated Panels"].forEach((category) => {
    assert.ok(panelHtml.includes(category));
  });

  merinoSolidSurfaces({}, { render: (...args) => { rendered = args; } });
  const solidSurfaceHtml = await ejs.renderFile(
    path.join(__dirname, "../views/public/layouts/main.ejs"),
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
    path.join(__dirname, "../views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  ["Lookbook – 1mm Laminates", "Starline – 0.8mm Laminates", "LinerPro – 0.72mm &amp; 0.8mm Laminates", "Magnum Collection"].forEach((category) => {
    assert.ok(centuryLaminatesHtml.includes(category));
  });

  centuryVeneers({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brand/centuryply/centuryveneers");
  const centuryVeneersHtml = await ejs.renderFile(
    path.join(__dirname, "../views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  ["NatzuraWoods – Natural Veneers", "SenzuraStyles – Reconstituted Veneers"].forEach((category) => {
    assert.ok(centuryVeneersHtml.includes(category));
  });

  centuryDoors({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brand/centuryply/centurydoors");
  const centuryDoorsHtml = await ejs.renderFile(
    path.join(__dirname, "../views/public/layouts/main.ejs"),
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
    path.join(__dirname, "../views/public/layouts/main.ejs"),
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
    path.join(__dirname, "../views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  ["MDF BOARD", "CARB MDF", "HDMR-MAX", "BOILTOUGH BWP-HDF-FR"].forEach((category) => {
    assert.ok(fiberBoardsHtml.includes(category));
  });

  crossbondValueAddedBoards({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].view, "pages/brand/crossbond/category/valueaddedboards/main");
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brand/crossbond/valueaddedboards");
  const valueAddedBoardsHtml = await ejs.renderFile(
    path.join(__dirname, "../views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  ["CRYSTAL UV GLOSS PANELS", "UHD ACRYLIC PANELS", "FEATHER TOUCH MATT PANELS"].forEach((category) => {
    assert.ok(valueAddedBoardsHtml.includes(category));
  });

  crossbondChipboard({}, { render: (...args) => { rendered = args; } });
  assert.equal(rendered[1].view, "pages/brand/crossbond/category/chipboard/main");
  assert.equal(rendered[1].seo.canonical, "http://localhost:3000/brand/crossbond/chipboard");
  const chipBoardHtml = await ejs.renderFile(
    path.join(__dirname, "../views/public/layouts/main.ejs"),
    { ...rendered[1], footerData },
  );
  assert.ok(chipBoardHtml.includes("PARTICLE BOARD"));
});
