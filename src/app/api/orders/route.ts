import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSslSession } from "@/lib/payments/sslcommerz";
const schema=z.object({email:z.string().email(),name:z.string().min(2),phone:z.string().min(8),items:z.array(z.object({gameId:z.string(),quantity:z.number().int().min(1).max(5)})).min(1).max(10)});
export async function POST(req:NextRequest){
  try{
    const input=schema.parse(await req.json());
    const ids=[...new Set(input.items.map(x=>x.gameId))];
    const games=await prisma.game.findMany({where:{id:{in:ids},isPublished:true}});
    if(games.length!==ids.length)return NextResponse.json({error:"One or more games are unavailable"}, {status:400});
    let subtotal = 0;

for (const item of input.items) {
  const game = games.find((g) => g.id === item.gameId);

  if (!game) {
    return NextResponse.json(
      { error: "Game not found" },
      { status: 400 }
    );
  }

  subtotal += game.pricePaisa * item.quantity;
}
);
