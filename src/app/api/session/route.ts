import { NextResponse } from "next/server";
import { getSession, isAdministratorEmail } from "@/lib/auth";

export async function GET() {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ signedIn: false, administrator: false });
  }

  return NextResponse.json({
    signedIn: true,
    administrator: isAdministratorEmail(user.email),
  });
}
