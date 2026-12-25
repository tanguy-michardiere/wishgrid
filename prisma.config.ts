import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
	schema: "prisma/schema.prisma",
	migrations: {
		path: "prisma/migrations",
	},
	datasource: {
		// biome-ignore lint/style/noProcessEnv: Prisma CLI configuration
		url: process.env.DATABASE_URL ?? "",
	},
});
