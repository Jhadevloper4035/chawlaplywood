const express = require("express");
const homeController = require("../controllers/homeController");
const contentController = require("../controllers/contentController");
const validate = require("../middleware/validate");
const blogValidator = require("../validators/blogValidator");
const productValidator = require("../validators/productValidator");
const careerValidator = require("../validators/careerValidator");

const router = express.Router();

router.get("/", homeController.index);
router.get("/default", (req, res) => res.redirect(301, "/"));
router.get("/contact-us", homeController.contact);
router.get("/default/contact-us", (req, res) => res.redirect(301, "/contact-us"));
router.get("/about-us", homeController.about);
router.get("/products", homeController.products);
router.get("/brands", homeController.brandsPage);
router.get("/brand/greenply", homeController.greenply);
router.get("/brnads/greenply", (req, res) => res.redirect(301, "/brand/greenply"));
router.get("/brand/merino", homeController.merino);
router.get("/brand/merino/laminate", homeController.merinoLaminates);
router.get("/brand/merino/panel", homeController.merinoPanels);
router.get("/brand/merino/solid-surface", homeController.merinoSolidSurfaces);
router.get("/brand/merino/fabwood", homeController.merinoFabwood);
router.get("/brand/action-tesa", homeController.actionTesa);
router.get("/brand/centuryply", homeController.centuryPly);
router.get("/brand/centuryply/centurylaminates", homeController.centuryLaminates);
router.get("/brand/centuryply/laminates", (req, res) => res.redirect(301, "/brand/centuryply/centurylaminates"));
router.get("/brand/centuryply/centuryveneers", homeController.centuryVeneers);
router.get("/brand/centuryply/veneers", (req, res) => res.redirect(301, "/brand/centuryply/centuryveneers"));
router.get("/brand/centuryply/centurydoors", homeController.centuryDoors);
router.get("/brand/centuryply/doors", (req, res) => res.redirect(301, "/brand/centuryply/centurydoors"));
router.get("/brand/greenlam", homeController.greenlam);
router.get("/brand/greenlam/laminates", homeController.greenlamLaminates);
router.get("/brand/greenlam/lamintes", (req, res) => res.redirect(301, "/brand/greenlam/laminates"));
router.get("/brand/greenlam/mfc", homeController.greenlamMfc);
router.get("/brand/crossbond", homeController.crossbond);
router.get("/brand/crossbond/fiberboards", homeController.crossbondFiberboards);
router.get("/brand/crossbond/valueaddedboards", homeController.crossbondValueAddedBoards);
router.get("/brand/crossbond/chipboard", homeController.crossbondChipboard);
router.get("/brands/merino-laminates", (req, res) => res.redirect(301, "/brand/merino"));
router.get("/product/:slug", homeController.productDetail);

router.post("/blogs", validate(blogValidator.createBlog), contentController.createBlog);
router.post("/products", validate(productValidator.createProduct), contentController.createProduct);
router.post("/careers", validate(careerValidator.applyCareer), contentController.applyCareer);

module.exports = router;
