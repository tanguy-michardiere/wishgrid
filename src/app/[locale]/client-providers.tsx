"use client";

import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
import { trpc } from "../../utils/trpc/client";

type Props = {
	children: ReactNode;
};

export const ClientProviders = trpc.withTRPC(function ClientProviders(props: Props) {
	return (
		<ThemeProvider
			attribute="data-theme"
			disableTransitionOnChange={true}
			scriptProps={{
				// Keep the SSR initializer executable; client copies must be inert data blocks.
				type: typeof window === "undefined" ? "text/javascript" : "text/plain",
			}}
		>
			{props.children}
			<ReactQueryDevtools />
		</ThemeProvider>
	);
});
