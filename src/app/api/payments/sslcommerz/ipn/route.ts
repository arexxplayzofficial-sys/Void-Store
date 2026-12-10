import { NextRequest,NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateSslTransaction } from "@/lib/payments/sslcommerz";
import { fulfillPaidOrder } from "@/lib/fulfillment";
export async function POST(req:NextRequest){
  const form=await req.formData();
  const valId=String(form.get("val_id")||"");
  const tranId=String(form.get("tran_id")||"");
  if(!valId||!tranId)return NextResponse.json({error:"Missing transaction fields"},{status:400});
  try{
    const verified=await validateSslTransaction(valId);
    const payment=await prisma.payment.findUnique({where:{orderId:tranId},include:{order:true}});
    const amount=Math.round(Number(verified.amount)*100);
    if(!payment||verified.status!=="VALID"||verified.tran_id!==tranId||amount!==payment.amountPaisa||verified.currency!=="BDT"){
      return NextResponse.json({error:"Payment validation failed"},{status:400});
    }
    if(payment.status!=="PAID"){
      await prisma.$transaction([
        prisma.payment.update({where:{id:payment.id},data:{status:"PAID",providerTransactionId:String(verified.bank_tran_id||valId),rawStatus:"VALID"}}),
        prisma.order.update({where:{id:tranId},data:{status:"PAID"}})
      ]);
    }
    await fulfillPaidOrder(tranId);
    return NextResponse.json({ok:true});
  }catch(e){console.error("IPN processing error",e);return NextResponse.json({error:"IPN processing failed"},{status:500})}
}
