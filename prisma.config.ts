import "dotenv/config";
import { defineConfig } from "prisma/config";
import { envs } from "./src/ApplicationLayer/config/environments";

export default defineConfig({
  schema: "prisma/schema.prisma",
  engine: "classic",
  datasource: {
    url: envs.MYSQL_URL,
  },
});
