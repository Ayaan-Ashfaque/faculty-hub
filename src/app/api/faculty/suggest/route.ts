import type { NextRequest } from "next/server";
import { suggestFaculty } from "@/lib/data";

const MAX_QUERY_LENGTH = 80;

export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, MAX_QUERY_LENGTH);

  try {
    const matches = await suggestFaculty(query, 8);
    return Response.json(
      matches.map(({ slug, name, department, ratingCount, avgOverall, classAverage, fromEarlier }) => ({
        slug,
        name,
        department,
        ratingCount,
        avgOverall,
        classAverage,
        fromEarlier,
      })),
    );
  } catch {
    return Response.json([], { status: 500 });
  }
}
