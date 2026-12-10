import { NextRequest,NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { encryptKey } from "@/lib/fulfillment";
export async function POST(req:NextRequest){
  if(!await isAdmin())return NextResponse.json({error:"Unauthorized"},{status:401});
  try{
    const body=await req.json() as {gameId:string;keys:string[]};
    if(!body.gameId||!Array.isArray(body.keys)||body.keys.length<1||body.keys.length>500)return NextResponse.json({error:"Invalid payload"},{status:400});
    const clean=body.keys.map(k=>String(k).trim()).filter(Boolean);
    await prisma.gameKey.createMany({data:clean.map(key=>({gameId:body.gameId,encryptedKey:encryptKey(key)}))});
    return NextResponse.json({inserted:clean.length});
  }catch{return NextResponse.json({error:"Could not import keys"},{status:400})}
}
