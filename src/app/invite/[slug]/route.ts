import { readFile } from "node:fs/promises";
import path from "node:path";
import { invites } from "@/content/invites";

// Built once at build time, like the other static pages. (A rewrite to the public file worked
// locally but 404s on Amplify, whose server can't see public/.)
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return invites.map((slug) => ({ slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const file = path.join(process.cwd(), "public", "invite", slug, "index.html");
  return new Response(await readFile(file, "utf8"), {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
