import { NextRequest,NextResponse } from "next/server";
export async function GET(req:NextRequest){
  const status=req.nextUrl.searchParams.get("status")||"pending";
  // The browser redirect is informational only. Fulfilment happens only after server-side validation/IPN.
  return NextResponse.redirect(new URL(`/payment-result?status=${encodeURIComponent(status)}`,req.url));
}
