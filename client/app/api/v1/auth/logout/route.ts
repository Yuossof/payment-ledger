import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json(
    { success: true, message: "Logged out successfully" },
    { status: 200 }
  );

  response.cookies.set("access_token", "", {
    path: "/api/v1",
    httpOnly: true,
    sameSite: "strict",
    maxAge: 0,
  });

  response.cookies.set("refresh_token", "", {
    path: "/api/v1",
    httpOnly: true,
    sameSite: "strict",
    maxAge: 0,
  });

  return response;
}
