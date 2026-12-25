import "dotenv/config";
// biome-ignore lint/correctness/noNodejsModules: resolve the project root
import { fileURLToPath } from "node:url";
import withNextBundleAnalyzer from "@next/bundle-analyzer";
import { createJiti } from "jiti";
import type { NextConfig } from "next";
import withNextIntl from "next-intl/plugin";
import { headers } from "./headers.config";

const jiti = createJiti(fileURLToPath(import.meta.url));
// ensure all environment variables are defined at build time
jiti("./src/env");

let nextConfig: NextConfig = {
	agentRules: false,
	experimental: { agentUpgrade: false },
	// type checking is done in CI
	typescript: { ignoreBuildErrors: true },
	reactStrictMode: true,
	reactCompiler: true,
	headers() {
		return Promise.resolve([{ source: "/:path*", headers }]);
	},
	poweredByHeader: false,
	images: {
		remotePatterns: [
			{ protocol: "https", hostname: "cdn.discordapp.com", port: "", pathname: "/avatars/**" },
		],
	},
	/** @param {import("webpack").Configuration} config */
	// webpack(config) {
	//   return config;
	// },
	serverExternalPackages: ["docx", "pdfkit"],
};

nextConfig = withNextIntl()(nextConfig);

nextConfig = withNextBundleAnalyzer({
	// biome-ignore lint/style/noProcessEnv: bundle analyzer toggle
	enabled: process.env.ANALYZE === "true",
})(nextConfig);

export default nextConfig;
