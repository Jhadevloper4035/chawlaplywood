const express = require("express");
const bodyParser = require("body-parser");

const config = require("./config/appConfig");
const footerData = require("./data/footerData");
const webRoutes = require("./routes/web");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.set("view engine", "ejs");
app.set("views", config.paths.views);

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use(express.static(config.paths.public));

app.use((req, res, next) => {
  res.locals.footerData = footerData;
  next();
});

app.use("/", webRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
