const { buildSeo } = require("../config/seo");
const AppError = require("../errors/AppError");
const merinoLaminates = require("../data/merinoLaminates.json");

const PRODUCTS_PER_PAGE = 24;
const productFilterGroups = [
  {
    key: "brand",
    title: "Brand",
    values: [...new Set(merinoLaminates.map((product) => product.brand).filter(Boolean))].sort(),
    valuesFor: (product) => [product.brand],
    matches: (product, value) => product.brand === value,
  },
  {
    key: "category",
    title: "Category",
    values: [...new Set(merinoLaminates.map((product) => product.category).filter(Boolean))].sort(),
    valuesFor: (product) => [product.category],
    matches: (product, value) => product.category === value,
  },
  {
    key: "subcategory",
    title: "Sub-category",
    values: [...new Set(merinoLaminates.flatMap((product) => product.productFamilies))].sort(),
    valuesFor: (product) => product.productFamilies,
    matches: (product, value) => product.productFamilies.includes(value),
  },
  {
    key: "finish",
    title: "Finish",
    values: [...new Set(merinoLaminates.flatMap((product) => product.finishes))].filter(Boolean).sort(),
    valuesFor: (product) => product.finishes,
    matches: (product, value) => product.finishes.includes(value),
  },
  {
    key: "colour",
    title: "Colour",
    values: [...new Set(merinoLaminates.flatMap((product) => product.colours))].filter(Boolean).sort(),
    valuesFor: (product) => product.colours,
    matches: (product, value) => product.colours.includes(value),
  },
];

const queryValues = (value) => (Array.isArray(value) ? value : [value])
  .filter((item) => typeof item === "string");

const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const productCategories = [...new Set(merinoLaminates.map((product) => product.category).filter(Boolean))];

const productFiltersFromQuery = (query = {}) => Object.fromEntries(productFilterGroups.map((group) => [
  group.key,
  [...new Set(queryValues(query[group.key]).filter((value) => group.values.includes(value)))],
]));

const filterGroupsFor = (selectedFilters) => productFilterGroups.map((group, index) => {
  const parentGroups = productFilterGroups.slice(0, index);
  const values = [...new Set(merinoLaminates
    .filter((product) => parentGroups.every((parentGroup) => (
      !selectedFilters[parentGroup.key].length
      || selectedFilters[parentGroup.key].some((value) => parentGroup.matches(product, value))
    )))
    .flatMap(group.valuesFor))]
    .filter(Boolean)
    .sort();

  return {
    ...group,
    options: values.map((value) => ({
      value,
      selected: selectedFilters[group.key].includes(value),
    })),
  };
});

const productListUrl = (filters, page = 1, path = "/products") => {
  const params = new URLSearchParams();

  productFilterGroups.forEach((group) => {
    filters[group.key].forEach((value) => params.append(group.key, value));
  });

  if (page > 1) params.set("page", page);
  const query = params.toString();
  return query ? `${path}?${query}` : path;
};

const productScopeFromParams = (params = {}) => {
  if (!params.categorySlug) return { path: "/products" };

  const category = productCategories.find((item) => slugify(item) === params.categorySlug);
  if (!category) return null;

  if (!params.subCategorySlug) {
    return { category, path: `/products/${slugify(category)}` };
  }

  const subCategory = [...new Set(merinoLaminates
    .filter((product) => product.category === category)
    .flatMap((product) => product.productFamilies))]
    .find((item) => slugify(item) === params.subCategorySlug);
  if (!subCategory) return null;

  return {
    category,
    subCategory,
    path: `/products/${slugify(category)}/${slugify(subCategory)}`,
  };
};

const boardProducts = [
  {
    category: "designer-laminates",
    tag: "GP",
    image: "/assets/images/products/1.jpeg",
    alt: "Greenply Platinum Plywood",
    title: "Greenply Platinum Plywood",
    href: "/product/greenply-platinum-plywood",
  },
  {
    category: "acrylic-laminates",
    tag: "SP",
    image: "/assets/images/products/2.jpeg",
    alt: "Exterior Grade MDF",
    title: "Acrylic Laminates",
  },
  {
    category: "veneers",
    tag: "CP",
    image: "/assets/images/products/3.jpeg",
    alt: "High Density Fibreboard",
    title: "Veneers",
  },
  {
    category: "acrylic-boards",
    tag: "CL",
    image: "/assets/images/products/4.jpeg",
    alt: "Super HDF",
    title: "Acrylic Boards",
  },
  {
    category: "UV-boards",
    tag: "PVC",
    image: "/assets/images/products/5.jpeg",
    alt: "Pre-lam Boards",
    title: "UV Boards",
  },
  {
    category: "designer-laminates",
    tag: "WP",
    image: "/assets/images/products/6.jpeg",
    alt: "Interior MDF Panels",
    title: "Designer Laminates",
  },
  {
    category: "UV-boards",
    tag: "PVC",
    image: "/assets/images/products/7.jpeg",
    alt: "Wood Finish Pre-lam",
    title: "UV Boards",
  },
  {
    category: "acrylic-laminates",
    tag: "SP",
    image: "/assets/images/products/1.jpeg",
    alt: "Moisture Resistant MDF",
    title: "Acrylic Laminates",
  },
];

const greenplyPlatinumProduct = {
  slug: "greenply-platinum-plywood",
  title: "Greenply Platinum Plywood",
  category: "Plywood & Blockboard",
  subtitle: "2X Superior Plywood",
  description:
    "Bring the science of plywood home. Built with PEN technology for improved protection, Greenply Platinum Plywood is made for reliable furniture and interior applications.",
  pdf: "/assets/pdfs/greenply-platinum-plywood.pdf",
  images: [
    "/assets/images/products/1.jpeg",
    "/assets/images/products/2.jpeg",
    "/assets/images/category/designer-laminates_1.jpg",
    "/assets/images/category/uv-boards_2.jpg",
  ],
  sizes: ["8' x 4'", "7' x 4'", "6' x 4'"],
  thicknesses: ["4mm", "6mm", "9mm", "12mm", "18mm"],
  specs: [
    ["Product Type", "Plywood & Blockboard"],
    ["Grade", "2X Superior Plywood"],
    ["Available Sizes", "8' x 4', 7' x 4', 6' x 4'"],
    ["Available Thickness", "4mm, 6mm, 9mm, 12mm, 18mm"],
    ["Warranty", "30 Years"],
    ["Certification", "IS 5509, CARB Certified"],
  ],
  features: [
    "2X Fire Retardant",
    "2X Waterproof",
    "2X Money Back Warranty",
    "IS 5509 Certified",
    "30 Years Warranty",
    "Zero formaldehyde emission for healthy interiors",
    "CARB Certified",
    "Borer- Fungus proof & Anti-Termite Guarantee (Preservative Treated as per IS 5539)",
    "Virashield - Anti-viral and Anti-bacterial properties",
    "4 Press Technology",
    "Calibrated",
    "Available at a price that mirrors excellence",
  ],
  warranty: "Warranty terms vary by size, thickness, and product application.",
  seo: {
    title: "Greenply Platinum Plywood | Chawla Plywood",
    description:
      "Greenply Platinum Plywood with PEN technology for durable furniture and interior applications.",
    keywords:
      "Greenply Platinum Plywood, plywood, furniture plywood, interior plywood, Chawla Plywood",
    image: "/assets/images/products/1.jpeg",
  },
};

const productsBySlug = {
  [greenplyPlatinumProduct.slug]: greenplyPlatinumProduct,
  ...Object.fromEntries(merinoLaminates.map((product) => [product.slug, product])),
};

exports.index = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "Chawla Plywood | MDF, HDHMR, Plywood & Interior Board Solutions",
      description:
        "Explore Chawla Plywood MDF, HDHMR, particle board, plywood, laminates, veneers, wall panels, louvers, and interior board solutions.",
      keywords:
        "Chawla Plywood, MDF boards, HDHMR boards, particle board, plywood, laminates, veneers, wall panels, louvers",
      path: "/",
      image: "/assets/images/banner/10.jpg",
    }),
    view: "pages/index",
    boardProducts,
  });
};

exports.products = (req, res, next) => {
  const scope = productScopeFromParams(req.params);
  if (!scope) return next(new AppError("Product category not found", 404));

  const selectedFilters = productFiltersFromQuery(req.query);
  const filteredProducts = merinoLaminates.filter((product) => (
    (!scope.category || product.category === scope.category)
    && (!scope.subCategory || product.productFamilies.includes(scope.subCategory))
    && productFilterGroups.every((group) => (
      !selectedFilters[group.key].length
      || selectedFilters[group.key].some((value) => group.matches(product, value))
    ))
  ));
  const totalPages = Math.max(Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE), 1);
  const requestedPage = Number.parseInt(req.query?.page, 10);
  const currentPage = Number.isSafeInteger(requestedPage) && requestedPage > 0
    ? Math.min(requestedPage, totalPages)
    : 1;
  const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
  const activeFilters = productFilterGroups.flatMap((group) => selectedFilters[group.key].map((value) => {
    const filtersWithoutValue = {
      ...selectedFilters,
      [group.key]: selectedFilters[group.key].filter((item) => item !== value),
    };

    return {
      label: group.title,
      value,
      clearUrl: productListUrl(filtersWithoutValue, 1, scope.path),
    };
  }));

  const pageProducts = filteredProducts.slice(startIndex, startIndex + PRODUCTS_PER_PAGE);
  const title = `${scope.subCategory || scope.category || "Products"} | Chawla Plywood`;
  const description =
    "Browse Chawla Plywood laminates, veneers, acrylic boards, UV boards, plywood, and interior board products.";
  const path = productListUrl(selectedFilters, currentPage, scope.path);
  const image = "/assets/images/products/1.jpeg";

  res.render("public/layouts/main", {
    seo: buildSeo({
      title,
      description,
      path,
      image,
    }),
    view: "pages/products",
    productListPath: scope.path,
    products: pageProducts,
    filterGroups: filterGroupsFor(selectedFilters),
    activeFilters,
    pagination: {
      currentPage,
      totalPages,
      totalProducts: filteredProducts.length,
      firstProduct: filteredProducts.length ? startIndex + 1 : 0,
      lastProduct: Math.min(startIndex + PRODUCTS_PER_PAGE, filteredProducts.length),
      previousUrl: currentPage > 1 ? productListUrl(selectedFilters, currentPage - 1, scope.path) : null,
      nextUrl: currentPage < totalPages ? productListUrl(selectedFilters, currentPage + 1, scope.path) : null,
    },
  });
};

exports.about = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "About Us | Chawla Plywood",
      description:
        "Learn about Chawla Plywood and our range of materials for furniture and interior projects.",
      path: "/about-us",
      image: "/assets/images/banner/11.jpg",
    }),
    view: "pages/about-us",
  });
};

exports.brandsPage = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "Brands | Chawla Plywood",
      description: "Explore Merino, Greenply, Action Tesa, Greenlam, CenturyPly, and Crossbond at Chawla Plywood.",
      keywords: "Merino, Greenply, Action Tesa, Greenlam, CenturyPly, Crossbond, Chawla Plywood",
      path: "/brands",
      image: "/assets/images/brands/meerino.jpg",
    }),
    view: "pages/brands",
  });
};

exports.contact = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "Contact Us | Chawla Plywood",
      description:
        "Contact Chawla Plywood for product guidance, material selection, and interior project enquiries.",
      path: "/contact-us",
      image: "/assets/images/banner/11.jpg",
    }),
    view: "pages/contact-us",
  });
};

exports.blogs = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "Blogs | Chawla Plywood",
      description: "Practical material-selection guidance for furniture and interior projects.",
      path: "/news",
      image: "/assets/images/banner/architects-and-designers.jpg",
    }),
    view: "pages/blogs/main",
  });
};

exports.greenply = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "Greenply | Chawla Plywood",
      description:
        "Explore Greenply plywood, doors, veneers, MDF, PVC, and flooring solutions at Chawla Plywood.",
      keywords:
        "Greenply, plywood, blockboard, doors, veneers, MDF, PVC, flooring, Chawla Plywood",
      path: "/brand/greenply",
      image: "/assets/images/brands/greenply.jpg",
    }),
    view: "pages/brand/greenply/main",
  });
};

exports.merino = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "Merino | Chawla Plywood",
      description:
        "Explore Merino laminates, panels, solid surfaces, and Fabwood solutions at Chawla Plywood.",
      keywords: "Merino, laminates, panels, solid surfaces, Fabwood, Chawla Plywood",
      path: "/brand/merino",
      image: "/assets/images/banner/meerino-laminate-banner-1.webp",
    }),
    view: "pages/brand/merino/main",
  });
};

exports.merinoLaminates = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "Merino Laminates | Chawla Plywood",
      description: "Explore Merino laminate collections for furniture and interior surfaces at Chawla Plywood.",
      path: "/brand/merino/laminate",
      image: "/assets/images/banner/meerino-laminate-banner-1.webp",
    }),
    view: "pages/brand/merino/category/laminate/main",
  });
};

exports.merinoPanels = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "Merino Panels | Chawla Plywood",
      description: "Explore Merino panel solutions for furniture and interior projects at Chawla Plywood.",
      path: "/brand/merino/panel",
      image: "/assets/images/category/pre-lam-board.jpeg",
    }),
    view: "pages/brand/merino/category/panel/main",
  });
};

exports.merinoSolidSurfaces = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "Merino Solid Surfaces | Chawla Plywood",
      description: "Explore Merino Hanex solid-surface solutions at Chawla Plywood.",
      path: "/brand/merino/solid-surface",
      image: "/assets/images/category/acrylic-boards_1.webp",
    }),
    view: "pages/brand/merino/category/solid-surface/main",
  });
};

exports.merinoFabwood = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "Fabwood HFSS | Chawla Plywood",
      description: "Explore Fabwood HFSS solutions for furniture and interior applications at Chawla Plywood.",
      path: "/brand/merino/fabwood",
      image: "/assets/images/category/hdf-super.jpeg",
    }),
    view: "pages/brand/merino/category/fabwood/main",
  });
};

exports.actionTesa = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "Action Tesa Boards | Chawla Plywood",
      description:
        "Explore Action Tesa HDHMR, particle, MDF, acrylic, UV, and specialty board solutions at Chawla Plywood.",
      keywords: "Action Tesa, HDHMR, MDF, particle board, acrylic boards, UV boards, Chawla Plywood",
      path: "/brand/action-tesa",
      image: "/assets/images/category/hdf-super.jpeg",
    }),
    view: "pages/brand/action-tesa/main",
  });
};

exports.centuryPly = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "CenturyPly | Chawla Plywood",
      description: "Explore CenturyLaminates, CenturyVeneers, and CenturyDoors at Chawla Plywood.",
      keywords: "CenturyPly, CenturyLaminates, CenturyVeneers, CenturyDoors, Chawla Plywood",
      path: "/brand/centuryply",
      image: "/assets/images/category/designer-laminates_1.jpg",
    }),
    view: "pages/brand/centuryply/main",
  });
};

exports.centuryLaminates = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "CenturyLaminates | Chawla Plywood",
      description: "Explore CenturyLaminates Lookbook, Starline, LinerPro, and Magnum Collection.",
      path: "/brand/centuryply/centurylaminates",
      image: "/assets/images/category/designer-laminates_1.jpg",
    }),
    view: "pages/brand/centuryply/category/laminates/main",
  });
};

exports.centuryVeneers = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "CenturyVeneers | Chawla Plywood",
      description: "Explore CenturyVeneers NatzuraWoods and SenzuraStyles collections.",
      path: "/brand/centuryply/centuryveneers",
      image: "/assets/images/category/veneer_1.jpg",
    }),
    view: "pages/brand/centuryply/category/veneers/main",
  });
};

exports.centuryDoors = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "CenturyDoors | Chawla Plywood",
      description: "Explore CenturyDoors flush, panel moulded, and decorative doors.",
      path: "/brand/centuryply/centurydoors",
      image: "/assets/images/products/flush-doors/doors_1.webp",
    }),
    view: "pages/brand/centuryply/category/doors/main",
  });
};

exports.greenlam = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "Greenlam | Chawla Plywood",
      description: "Explore Greenlam laminates, veneer laminates, and MFC solutions at Chawla Plywood.",
      keywords: "Greenlam, HPL, veneer laminates, MFC, Chawla Plywood",
      path: "/brand/greenlam",
      image: "/assets/images/brands/greenlam/greenlam/banner.jpg",
    }),
    view: "pages/brand/greenlam/main",
  });
};

exports.greenlamLaminates = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "Greenlam Laminates | Chawla Plywood",
      description: "Explore Greenlam HPL, HD Gloss, Unicore, performance, and specialty laminates.",
      path: "/brand/greenlam/laminates",
      image: "/assets/images/brands/greenlam/greenlam/banner.jpg",
    }),
    view: "pages/brand/greenlam/category/laminates/main",
  });
};

exports.greenlamMfc = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "Greenlam MFC | Chawla Plywood",
      description: "Explore Greenlam MFC Core, MFC Core+, and MFC HMR boards for interior furniture.",
      path: "/brand/greenlam/mfc",
      image: "/assets/images/brands/greenlam/greenlam/MFC/mfc-core.png",
    }),
    view: "pages/brand/greenlam/category/mfc/main",
  });
};

exports.crossbond = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "Crossbond | Chawla Plywood",
      description: "Explore Crossbond plywood and interior board solutions at Chawla Plywood.",
      keywords: "Crossbond, plywood, interior boards, Chawla Plywood",
      path: "/brand/crossbond",
      image: "/assets/images/brands/crossbond.jpg",
    }),
    view: "pages/brand/crossbond/main",
  });
};

exports.crossbondFiberboards = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "Crossbond Fiber Boards | Chawla Plywood",
      description: "Explore Crossbond MDF, CARB MDF, HDMR-MAX, and BOILTOUGH BWP-HDF-FR boards.",
      path: "/brand/crossbond/fiberboards",
      image: "/assets/images/banner/mdf-board.jpeg",
    }),
    view: "pages/brand/crossbond/category/fiberboards/main",
  });
};

exports.crossbondValueAddedBoards = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "Crossbond Value Added Boards | Chawla Plywood",
      description: "Explore Crossbond Crystal UV Gloss, UHD Acrylic, and Feather Touch Matt panels.",
      path: "/brand/crossbond/valueaddedboards",
      image: "/assets/images/category/uv-boards_1.jpg",
    }),
    view: "pages/brand/crossbond/category/valueaddedboards/main",
  });
};

exports.crossbondChipboard = (req, res) => {
  res.render("public/layouts/main", {
    seo: buildSeo({
      title: "Crossbond Chip Boards | Chawla Plywood",
      description: "Explore Crossbond particle board solutions for furniture and interior applications.",
      path: "/brand/crossbond/chipboard",
      image: "/assets/images/category/pre-lam-board.jpeg",
    }),
    view: "pages/brand/crossbond/category/chipboard/main",
  });
};

exports.productDetail = (req, res, next) => {
  const product = productsBySlug[req.params.slug];

  if (!product) {
    return next(new AppError("Product not found", 404));
  }

  res.render("public/layouts/main", {
    seo: buildSeo({
      title: product.seo.title,
      description: product.seo.description,
      keywords: product.seo.keywords,
      path: `/product/${product.slug}`,
      image: product.seo.image,
    }),
    view: "pages/product-detail",
    product,
    relatedProducts: merinoLaminates.filter((item) => item.slug !== product.slug).slice(0, 4),
    recentProducts: merinoLaminates.filter((item) => item.slug !== product.slug).slice(4, 8),
  });
};
