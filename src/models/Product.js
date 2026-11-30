const mongoose = require("mongoose");

const seoSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  keywords: { type: String, required: true, trim: true },
  image: { type: String, default: null, trim: true },
}, { _id: false });

const productSchema = new mongoose.Schema({
  designCode: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, index: true, trim: true },
  title: { type: String, required: true, trim: true },
  tag: { type: String, default: "", trim: true },
  href: { type: String, default: "", trim: true },
  image: { type: String, default: null, trim: true },
  images: { type: [String], default: [] },
  alt: { type: String, default: "", trim: true },
  brand: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  productFamilies: { type: [String], default: [] },
  applications: { type: [String], default: [] },
  designCategory: { type: String, default: "", trim: true },
  finishes: { type: [String], default: [] },
  sizeMm: { type: String, default: "", trim: true },
  sizeFt: { type: String, default: "", trim: true },
  sizes: { type: [String], default: [] },
  thicknessMm: { type: String, default: "", trim: true },
  thicknesses: { type: [String], default: [] },
  structure: { type: String, default: "", trim: true },
  species: { type: String, default: "", trim: true },
  colours: { type: [String], default: [] },
  designBar: { type: String, default: "", trim: true },
  productType: { type: String, default: "", trim: true },
  description: { type: String, default: "", trim: true },
  orientation: { type: String, default: "", trim: true },
  market: { type: String, default: "", trim: true },
  sourceProductId: { type: String, default: "", trim: true },
  sourceTitle: { type: String, default: "", trim: true },
  categoryAssignments: { type: [String], default: [] },
  sourceImageUrl: { type: String, default: "", trim: true },
  imageDimensions: { type: String, default: "", trim: true },
  imageStatus: { type: String, default: "", trim: true },
  detailStatus: { type: String, default: "", trim: true },
  availability: { type: String, default: "", trim: true },
  price: { type: String, default: "", trim: true },
  stock: { type: String, default: "", trim: true },
  relatedProductUrls: { type: [String], default: [] },
  productUrl: { type: String, default: "", trim: true },
  sourceModified: { type: String, default: "", trim: true },
  capturedDate: { type: String, default: "", trim: true },
  subtitle: { type: String, default: "", trim: true },
  specs: { type: [[String]], default: [] },
  features: { type: [String], default: [] },
  seo: { type: seoSchema, required: true },
}, { timestamps: true });



productSchema.index({ category: 1, productFamilies: 1 });
module.exports = mongoose.model("Product", productSchema);
