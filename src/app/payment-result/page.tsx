export default async function PaymentResult({searchParams}:{searchParams:Promise<{status?:string}>}){
 const {status}=await searchParams;
 return <main className="wrap" style={{padding:"100px 24px"}}><div className="kicker">VOID GAMES / PAYMENT</div><h1 style={{fontSize:54}}>Payment {status==="success"?"processing":status||"pending"}.</h1><p className="muted">Your game keys are released only after server-side payment verification. Check your order page shortly.</p><a className="btn" href="/">Back to store</a></main>
}
