import { NextRequest, NextResponse } from "next/server";
import { destroyCustomerSession } from "@/lib/customer-auth";

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("customer_session")?.value;
    if (token) {
      await destroyCustomerSession(token);
    }

    const response = NextResponse.json({ success: true });
    response.cookies.set("customer_session", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json({ success: true });
  }
}
