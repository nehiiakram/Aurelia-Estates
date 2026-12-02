import dotenv from "dotenv";
dotenv.config();

import app from "./src/app.js";
import connectDB from "./src/db/db.js";

const port = process.env.PORT || 3000;

async function startServer() {
  try {
    await connectDB();
    app.listen(port, () => {
      console.log(`Property Rental Portal API listening on port ${port}`);
    });
  } catch (error) {
    console.error("Server start error:", error.message);
  }
}

startServer();
