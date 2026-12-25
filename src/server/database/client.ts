import { PrismaPg } from "@prisma/adapter-pg";
import { escapeWhitespace, formatQuery } from "prisma-query-formatter";
import "server-only";
import { env } from "../../env";
import { PrismaClient } from "../../generated/prisma/client";
import { logger } from "../logger";

const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });

export const databaseClient = new PrismaClient({
	adapter,
	log: [
		{ emit: "event", level: "query" },
		{ emit: "event", level: "info" },
		{ emit: "event", level: "warn" },
		{ emit: "event", level: "error" },
	],
});

databaseClient.$on("query", (e) => {
	logger.debug(
		formatQuery(e.query.replaceAll('"public".', ""), e.params, {
			paramTransformer: escapeWhitespace,
		}),
	);
});
databaseClient.$on("info", (e) => {
	logger.info(e.message);
});
databaseClient.$on("warn", (e) => {
	logger.warning(e.message);
});
databaseClient.$on("error", (e) => {
	logger.error(e.message);
});
