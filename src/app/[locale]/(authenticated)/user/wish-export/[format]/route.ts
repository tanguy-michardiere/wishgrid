import { stringify as csvStringify } from "csv-stringify/sync";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { auth } from "../../../../../../auth";
import { databaseClient } from "../../../../../../server/database/client";
import { generateDocx } from "./generate-docx";
import { generatePdf } from "./generate-pdf";
import type { Params } from "./params";

const ParsedParams = z.object({
	locale: z.enum(["en", "fr"]),
	format: z.enum(["json", "csv", "docx", "pdf"]),
});

export async function GET(
	_request: NextRequest,
	context: { params: Promise<Params> },
): Promise<NextResponse> {
	const session = await auth();
	if (session === null) {
		return NextResponse.json(null, { status: 401 });
	}

	const params = ParsedParams.safeParse(await context.params);
	if (!params.success) {
		return NextResponse.json(null, { status: 404 });
	}
	const { locale, format } = params.data;

	const t = await getTranslations({
		locale,
		namespace: "wish-export",
	});

	const { wishes } = await databaseClient.user.findUniqueOrThrow({
		include: {
			wishes: {
				select: {
					title: true,
					description: true,
					link: true,
				},
				orderBy: { title: "asc" },
			},
		},
		where: { id: session.user.id },
	});

	const localizedWishes = wishes.map(({ title, description, link }) => ({
		[t("title")]: title,
		[t("description")]: description,
		[t("link")]: link,
	}));

	switch (format) {
		case "json":
			return new NextResponse(JSON.stringify(localizedWishes, undefined, 2));
		case "csv":
			return new NextResponse(
				csvStringify(localizedWishes, {
					columns: [t("title"), t("description"), t("link")],
					header: true,
					cast: {
						string(value) {
							return value.replaceAll("\n", "\\n");
						},
					},
				}),
			);
		case "docx": {
			const body = await generateDocx(wishes);
			return new NextResponse(new Uint8Array(body));
		}
		case "pdf": {
			const body = await generatePdf(wishes);
			return new NextResponse(new Uint8Array(body));
		}
	}
}
