import { NextRequest, NextResponse } from "next/server";

const ASCII_CARD = `
+------------------------------------------------------------------+
|  KUSHAL SHARMA — Backend & AI Systems Engineer                   |
|  Final-year B.Tech CSE (2023-2027) · Greater Noida, India        |
+------------------------------------------------------------------+
|  "Ships agents and backends that survive real users."            |
|                                                                  |
|  WINS     : 3 Hackathon Wins (1st / 700+ @ Hack O'Clock)         |
|  FINALIST : Top 8 / 500+ @ NIT Kurukshetra Hackathon             |
|  SCALE    : 100+ concurrent on NERV · 5,000+ students @ Paramount|
|  DSA      : LeetCode 1800+ rating · 750+ problems solved         |
|                                                                  |
|  EMAIL    : kushalsharm4345@gmail.com                            |
|  GITHUB   : https://github.com/kushal4345                        |
|  LINKEDIN : https://linkedin.com/in/kushal-sharma-67378a279      |
|  JSON API : /api/me                                              |
+------------------------------------------------------------------+
`;

export function middleware(request: NextRequest) {
  const ua = request.headers.get("user-agent") || "";
  if (request.nextUrl.pathname === "/" && /^curl\//i.test(ua)) {
    return new NextResponse(ASCII_CARD, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/"],
};
