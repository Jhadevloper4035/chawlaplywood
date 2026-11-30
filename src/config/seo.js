const config = require("./appConfig");

const absoluteUrl = (value) => {
  if (/^https?:\/\//i.test(value)) return value;
  return new URL(value, config.siteUrl).toString();
};

const buildSeo = ({ title, description, path, image, keywords, robots, type } = {}) => {
  if (!title || !description || !path) {
    throw new Error("SEO requires a title, description, and path");
  }

  const canonical = absoluteUrl(path);
  const seo = {
    title,
    description,
    canonical,
    siteName: config.siteName,
    schema: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": canonical,
      url: canonical,
      name: title,
      description,
    },
  };

  if (image) {
    seo.image = absoluteUrl(image);
    seo.schema.primaryImageOfPage = seo.image;
  }
  if (keywords) seo.keywords = keywords;
  if (robots) seo.robots = robots;
  if (type) seo.type = type;

  return seo;
};

module.exports = {
  buildSeo,
};
