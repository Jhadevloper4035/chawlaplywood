const fs = require("node:fs");
const path = require("node:path");
const { inflateRawSync } = require("node:zlib");
const sharp = require("sharp");

const rootDirectory = path.resolve(__dirname, "..");
const workbookPath = path.join(rootDirectory, "src/data/Chawla_Plywood_Merino_Laminates.xlsx");
const dataPath = path.join(rootDirectory, "src/data/merinoLaminates.json");
const imagesDirectory = path.join(rootDirectory, "public/uploads/products");

const decodeXml = (value = "") => value
  .replace(/&amp;/g, "&")
  .replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">")
  .replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'");

const splitValues = (value) => value ? value.split(";").map((item) => item.trim()).filter(Boolean) : [];

const readZipEntries = (filePath) => {
  const archive = fs.readFileSync(filePath);
  let endOfCentralDirectory = -1;

  for (let index = archive.length - 22; index >= Math.max(0, archive.length - 65_557); index -= 1) {
    if (archive.readUInt32LE(index) === 0x06054b50) {
      endOfCentralDirectory = index;
      break;
    }
  }

  if (endOfCentralDirectory === -1) throw new Error("The workbook is not a valid ZIP archive.");

  const entryCount = archive.readUInt16LE(endOfCentralDirectory + 10);
  let offset = archive.readUInt32LE(endOfCentralDirectory + 16);
  const entries = new Map();

  for (let index = 0; index < entryCount; index += 1) {
    if (archive.readUInt32LE(offset) !== 0x02014b50) throw new Error("The workbook central directory is invalid.");

    const compression = archive.readUInt16LE(offset + 10);
    const compressedSize = archive.readUInt32LE(offset + 20);
    const nameLength = archive.readUInt16LE(offset + 28);
    const extraLength = archive.readUInt16LE(offset + 30);
    const commentLength = archive.readUInt16LE(offset + 32);
    const localHeaderOffset = archive.readUInt32LE(offset + 42);
    const name = archive.subarray(offset + 46, offset + 46 + nameLength).toString("utf8");

    if (archive.readUInt32LE(localHeaderOffset) !== 0x04034b50) throw new Error(`Invalid local header for ${name}.`);

    const localNameLength = archive.readUInt16LE(localHeaderOffset + 26);
    const localExtraLength = archive.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLength + localExtraLength;
    const compressed = archive.subarray(dataStart, dataStart + compressedSize);
    const contents = compression === 0 ? compressed : compression === 8 ? inflateRawSync(compressed) : null;

    if (!contents) throw new Error(`Unsupported compression method for ${name}.`);

    entries.set(name, contents);
    offset += 46 + nameLength + extraLength + commentLength;
  }

  return entries;
};

const getEntryText = (entries, entryName) => {
  const entry = entries.get(entryName);
  if (!entry) throw new Error(`Workbook entry ${entryName} is missing.`);
  return entry.toString("utf8");
};

const parseRows = (sheetXml) => [...sheetXml.matchAll(/<x:row\b[^>]*r="(\d+)"[^>]*>([\s\S]*?)<\/x:row>/g)]
  .map(([, number, row]) => ({
    number: Number(number),
    cells: Object.fromEntries([...row.matchAll(/<x:c\b[^>]*\/>|<x:c\b[^>]*>[\s\S]*?<\/x:c>/g)].map(([cell]) => [
      cell.match(/r="([A-Z]+)/)?.[1],
      decodeXml(cell.match(/<x:v>([\s\S]*?)<\/x:v>/)?.[1] || ""),
    ])),
  }));

const parseImagesByRow = (drawingXml, relationshipsXml) => {
  const targetsByRelationship = new Map([...relationshipsXml.matchAll(/<Relationship\b[^>]*>/g)]
    .map(([relationship]) => [
      relationship.match(/\bId="([^"]+)"/)?.[1],
      relationship.match(/\bTarget="([^"]+)"/)?.[1],
    ])
    .filter(([id, target]) => id && target)
    .map(([id, target]) => [id, target.startsWith("/")
      ? target.slice(1)
      : path.posix.normalize(path.posix.join("xl/drawings", target))]));

  return new Map([...drawingXml.matchAll(/<xdr:oneCellAnchor>([\s\S]*?)<\/xdr:oneCellAnchor>/g)]
    .map(([, anchor]) => [
      Number(anchor.match(/<xdr:row>(\d+)<\/xdr:row>/)?.[1]),
      targetsByRelationship.get(anchor.match(/r:embed="([^"]+)"/)?.[1]),
    ]));
};

const toProduct = (cells, image) => {
  const designCode = cells.B;
  const name = cells.C;
  const slug = cells.W;
  const imagePath = image ? `/uploads/products/${slug}.webp` : null;
  const productFamilies = splitValues(cells.D);
  const applications = splitValues(cells.E);
  const finishes = splitValues(cells.G);
  const colours = splitValues(cells.M);
  const categoryAssignments = splitValues(cells.X);

  return {
    designCode,
    slug,
    title: name,
    tag: designCode,
    href: `/product/${slug}`,
    image: imagePath,
    images: imagePath ? [imagePath] : [],
    alt: cells.Z || `${designCode} - ${name}`,
    brand: cells.R,
    category: cells.S,
    productFamilies,
    applications,
    designCategory: cells.F,
    finishes,
    sizeMm: cells.H,
    sizeFt: cells.I,
    sizes: [cells.I, cells.H].filter(Boolean),
    thicknessMm: cells.J,
    thicknesses: splitValues(cells.J),
    structure: cells.K,
    species: cells.L,
    colours,
    designBar: cells.N,
    productType: cells.O,
    description: cells.P,
    orientation: cells.Q,
    market: cells.T,
    sourceProductId: cells.U,
    sourceTitle: cells.V,
    categoryAssignments,
    sourceImageUrl: cells.Y,
    imageDimensions: cells.AA,
    imageStatus: cells.AB,
    detailStatus: cells.AC,
    availability: cells.AD,
    price: cells.AE,
    stock: cells.AF,
    relatedProductUrls: splitValues(cells.AG),
    productUrl: cells.AH,
    sourceModified: cells.AI,
    capturedDate: cells.AJ,
    subtitle: [designCode, cells.F].filter(Boolean).join(" · "),
    specs: [
      ["Design code", designCode],
      ["Product family", productFamilies.join(", ")],
      ["Finish", finishes.join(", ")],
      ["Size", [cells.I, cells.H].filter(Boolean).join(" / ")],
      ["Thickness", cells.J],
      ["Structure", cells.K],
      ["Species", cells.L],
      ["Colours", colours.join(", ")],
      ["Orientation", cells.Q],
    ].filter(([, value]) => value),
    features: categoryAssignments,
    seo: {
      title: `${designCode} ${name} | Chawla Plywood`,
      description: cells.P || `${name} laminate from Merino.`,
      keywords: [cells.R, cells.S, cells.F, cells.L, ...colours].filter(Boolean).join(", "),
      image: imagePath,
    },
  };
};

const isWebp = (image) => image.subarray(0, 4).toString("ascii") === "RIFF"
  && image.subarray(8, 12).toString("ascii") === "WEBP";

const main = async () => {
  const entries = readZipEntries(workbookPath);
  const rows = parseRows(getEntryText(entries, "xl/worksheets/sheet1.xml"));
  const imagesByRow = parseImagesByRow(
    getEntryText(entries, "xl/drawings/drawing1.xml"),
    getEntryText(entries, "xl/drawings/_rels/drawing1.xml.rels"),
  );
  const dataRows = rows.filter((row) => row.number >= 6);
  const products = dataRows.map((row) => toProduct(row.cells, imagesByRow.get(row.number - 1)));
  const invalidRows = dataRows.filter((row) => !row.cells.B || !row.cells.W || !row.cells.C);

  if (!products.length || invalidRows.length) {
    throw new Error(`Every imported product must have a design code, slug, and title. Invalid rows: ${invalidRows.map((row) => row.number).join(", ")}`);
  }

  if (new Set(products.map((product) => product.slug)).size !== products.length) {
    throw new Error("Imported product slugs must be unique.");
  }

  fs.mkdirSync(path.dirname(dataPath), { recursive: true });
  fs.mkdirSync(imagesDirectory, { recursive: true });

  for (const [index, product] of products.entries()) {
    const imageName = imagesByRow.get(dataRows[index].number - 1);
    if (!imageName || !product.image) continue;

    const image = entries.get(imageName);
    if (!image) throw new Error(`Missing embedded image ${imageName}.`);
    const imagePath = path.join(imagesDirectory, path.basename(product.image));

    if (isWebp(image)) fs.writeFileSync(imagePath, image);
    else await sharp(image).webp({ lossless: true }).toFile(imagePath);
  }

  fs.writeFileSync(dataPath, `${JSON.stringify(products, null, 2)}\n`);
  console.log(`Imported ${products.length} products and ${products.filter((product) => product.image).length} images.`);
};

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
