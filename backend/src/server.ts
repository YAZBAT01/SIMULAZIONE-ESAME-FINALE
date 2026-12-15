import mongoose from "mongoose";
import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { seedDatabase } from "./seed/seed.js";

const app = createApp();

mongoose
  .connect(env.mongoUri)
  .then(async () => {
    await seedDatabase();
    app.listen(env.port, () =>
      console.log(`Academy API disponibile su http://localhost:${env.port}`),
    );
  })
  .catch((error) => {
    console.error("Connessione MongoDB non riuscita:", error);
    process.exit(1);
  });
