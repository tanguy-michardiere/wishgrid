import type { Header } from "next/dist/lib/load-custom-routes";

const self = "'self'";
const data = "data:";
const blob = "blob:";
const none = "'none'";
const unsafeEval = "'unsafe-eval'";
const unsafeInline = "'unsafe-inline'";

const contentSecurityPolicy: Record<string, string[]> = {
	"base-uri": [self],
	"default-src": [self],
	"font-src": [self],
	"form-action": [self],
	"frame-ancestors": [none],
	"frame-src": ["vercel.live"],
	"img-src": [self, blob, data],
	"object-src": [none],
	"script-src": [self, unsafeEval, unsafeInline, "vercel.live"],
	"style-src": [self, unsafeInline],
};

function addSrc(key: string, value: string) {
	if (key in contentSecurityPolicy) {
		// @ts-expect-error checked by the line above
		contentSecurityPolicy[key].push(value);
	} else {
		contentSecurityPolicy[key] = [self, value];
	}
}

// biome-ignore lint/style/noProcessEnv: NODE_ENV
if (process.env.NODE_ENV === "development") {
	// mock script used only in development
	addSrc("script-src", "va.vercel-scripts.com");
}

export const headers = [
	{ key: "X-DNS-Prefetch-Control", value: "on" },
	{ key: "X-XSS-Protection", value: "1; mode=block" },
	{ key: "X-Frame-Options", value: "DENY" },
	// https://www.w3.org/TR/permissions-policy-1/
	{ key: "Permissions-Policy", value: "web-share=self" },
	{ key: "X-Content-Type-Options", value: "nosniff" },
	{ key: "Referrer-Policy", value: "origin-when-cross-origin" },
	{
		key:
			// biome-ignore lint/style/noProcessEnv: NODE_ENV
			process.env.NODE_ENV === "production"
				? "Content-Security-Policy"
				: "Content-Security-Policy-Report-Only",
		value: Object.entries(contentSecurityPolicy)
			.map(([key, value]) => `${key} ${value.join(" ")}`)
			.join("; "),
	},
] satisfies Header["headers"];
