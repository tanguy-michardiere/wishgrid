import "dotenv/config";
// biome-ignore lint/correctness/noNodejsModules: resolve the project root
import { fileURLToPath } from "node:url";
import withNextBundleAnalyzer from "@next/bundle-analyzer";
import { createJiti } from "jiti";
import withNextIntl from "next-intl/plugin";
import { headers } from "./headers.config.mjs";

const jiti = createJiti(fileURLToPath(import.meta.url));
// ensure all environment variables are defined at build time
jiti("./src/env");

/** @type {import("next").NextConfig} */
let nextConfig = {
	agentRules: false,
	experimental: { agentUpgrade: false },
	reactStrictMode: true,
	reactCompiler: true,
	poweredByHeader: false,
	// type checking is done in CI
	typescript: { ignoreBuildErrors: true },
	images: {
		remotePatterns: [
			{ protocol: "https", hostname: "cdn.discordapp.com", port: "", pathname: "/avatars/**" },
		],
	},
	headers() {
		return Promise.resolve([{ source: "/:path*", headers }]);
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
