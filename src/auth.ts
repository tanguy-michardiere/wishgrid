import { PrismaAdapter } from "@auth/prisma-adapter";
import type { Session } from "next-auth";
import NextAuth from "next-auth";
import Discord from "next-auth/providers/discord";
import Resend from "next-auth/providers/resend";
import type { User } from "./generated/prisma/client";
import "server-only";
import { env } from "./env";
import { databaseClient } from "./server/database/client";
import { logger } from "./server/logger";

const adapter = PrismaAdapter(databaseClient);
adapter.createUser = async (data) =>
	databaseClient.user.create({
		data: {
			...data,
			// biome-ignore lint/style/noNonNullAssertion: guaranteed by the form page
			name: data.name ?? data.email.split("@", 2)[0]!,
		},
	});

const nextAuth = NextAuth({
	adapter,
	// TODO: customize email
	providers: [
		Discord({ issuer: "https://discord.com" }),
		Resend(
			env.NODE_ENV !== "development"
				? {
						from: "WishGrid <no-reply@wishgrid.app>",
					}
				: {
						sendVerificationRequest({ url }) {
							logger.debug(url);
						},
					},
		),
	],
	basePath: "/api/auth",
	pages: {
		signIn: "/sign-in",
		signOut: "/",
		error: "/auth/error",
		verifyRequest: "/auth/verify-request",
	},
	callbacks: {
		// @ts-expect-error in database mode we always have `user` and not `token`
		session({ session, user }: { session: Session; user: User }) {
			session.user = user;
			return session;
		},
	},
	debug: true,
	logger: {
		debug: logger.debug,
		warn: logger.warning,
		error: logger.error,
	},
});

export const { handlers, auth } = nextAuth;
export const signIn = nextAuth.signIn.bind(nextAuth);
export const signOut = nextAuth.signOut.bind(nextAuth);
