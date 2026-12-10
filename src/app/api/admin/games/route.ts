import { NextRequest,NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
export async function GET(){if(!await isAdmin())return NextResponse.json({error:"Unauthorized"},{status:401});const games=await prisma.game.findMany({include:{_count:{select:{keys:true}}},orderBy:{createdAt:"desc"}});return NextResponse.json(games)}
export async function POST(req:NextRequest){
 if(!await isAdmin())return NextResponse.json({error:"Unauthorized"},{status:401});
 const b=await req.json();
 if(!b.title||!b.slug||!Number.isInteger(b.pricePaisa)||b.pricePaisa<0)return NextResponse.json({error:"Invalid game fields"},{status:400});
 const game=await prisma.game.create({data:{title:b.title,slug:b.slug,description:b.description||"",category:b.category||"Other",platform:b.platform||"PC",pricePaisa:b.pricePaisa,imageUrl:b.imageUrl||null,isPublished:Boolean(b.isPublished)}});
 return NextResponse.json(game,{status:201});
}
