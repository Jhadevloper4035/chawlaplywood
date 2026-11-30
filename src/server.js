const app = require("./app");
const config = require("./config/appConfig");
const connectDatabase = require("./config/database");

const startServer = async () => {
  try {
    
    await connectDatabase();

    app.listen(config.port, () => {
      console.log(`App Is running at http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error("Unable to connect to MongoDB.");
    process.exit(1);
  }
};

startServer();
