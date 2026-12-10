const sandbox = process.env.SSLCOMMERZ_SANDBOX !== "false";
const base = sandbox ? "https://sandbox.sslcommerz.com" : "https://securepay.sslcommerz.com";
function credentials() {
  const store_id = process.env.SSLCOMMERZ_STORE_ID;
  const store_passwd = process.env.SSLCOMMERZ_STORE_PASSWORD;
  if (!store_id || !store_passwd) throw new Error("Missing SSLCommerz credentials");
  return {store_id,store_passwd};
}
export async function createSslSession(input: {
  tranId:string; amount:string; customerName:string; email:string; phone:string;
}) {
  const c = credentials();
  const site = process.env.NEXT_PUBLIC_SITE_URL!;
  const body = new URLSearchParams({
    ...c, total_amount:input.amount, currency:"BDT", tran_id:input.tranId,
    success_url:`${site}/api/payments/sslcommerz/return?status=success`,
    fail_url:`${site}/api/payments/sslcommerz/return?status=failed`,
    cancel_url:`${site}/api/payments/sslcommerz/return?status=cancelled`,
    ipn_url:`${site}/api/payments/sslcommerz/ipn`,
    shipping_method:"NO", product_name:"Digital Game", product_category:"Digital Goods",
    product_profile:"digital-goods", cus_name:input.customerName || "VOID Customer",
    cus_email:input.email, cus_add1:"Online", cus_city:"Dhaka", cus_postcode:"1207",
    cus_country:"Bangladesh", cus_phone:input.phone || "01700000000"
  });
  const res = await fetch(`${base}/gwprocess/v4/api.php`,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body,cache:"no-store"});
  const data = await res.json();
  if (!res.ok || data.status !== "SUCCESS" || !data.GatewayPageURL) throw new Error(data.failedreason || "Could not start payment");
  return data.GatewayPageURL as string;
}
export async function validateSslTransaction(valId:string) {
  const c=credentials();
  const url=new URL(`${base}/validator/api/validationserverAPI.php`);
  url.searchParams.set("val_id",valId);url.searchParams.set("store_id",c.store_id);
  url.searchParams.set("store_passwd",c.store_passwd);url.searchParams.set("format","json");
  const res=await fetch(url,{cache:"no-store"});
  if(!res.ok) throw new Error("Payment validation request failed");
  return res.json();
}
