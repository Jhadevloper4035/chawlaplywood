const mongoose = require("mongoose");

const seoMetaSchema = new mongoose.Schema({
  pagePath: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    match: [/^\//, "Page path must start with a slash"],
  },
  title: { type: String, required: true, trim: true, maxlength: 70 },
  description: { type: String, required: true, trim: true, maxlength: 160 },
  keywords: { type: String, trim: true },
  image: { type: String, trim: true },
}, { timestamps: true });

module.exports = mongoose.model("SeoMeta", seoMetaSchema);
