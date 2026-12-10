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
    const subtotal= input.items.reduce((sum,item)=>sum+(games.find(g=>g.id===item.gameId)!.pricePaisa*item.quantity),0);
    const order=await prisma.order.create({data:{user:{connectOrCreate:{where:{email:input.email},create:{email:input.email,name:input.name}}},subtotalPaisa:subtotal,items:{create:input.items.map(item=>({gameId:item.gameId,quantity:item.quantity,unitPricePaisa:games.find(g=>g.id===item.gameId)!.pricePaisa}))},payment:{create:{provider:"SSLCOMMERZ",amountPaisa:subtotal}}}});
    const url=await createSslSession({tranId:order.id,amount:(subtotal/100).toFixed(2),customerName:input.name,email:input.email,phone:input.phone});
    return NextResponse.json({orderId:order.id,paymentUrl:url});
  }catch(e){console.error(e);return NextResponse.json({error:"Could not create order. Check store setup and try again."},{status:400})}
}
