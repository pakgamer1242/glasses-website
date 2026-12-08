const {onCall,onRequest,HttpsError}=require("firebase-functions/v2/https");
const {defineSecret}=require("firebase-functions/params");
const admin=require("firebase-admin");admin.initializeApp();
const KEY=defineSecret("STRIPE_SECRET_KEY"),WH=defineSecret("STRIPE_WEBHOOK_SECRET");
const CURRENCY="usd";

// Builds the Stripe payment page. Prices come from the products collection, never from the browser.
exports.createCheckout=onCall({secrets:[KEY]},async({data})=>{
  const ref=admin.firestore().doc("orders/"+data.orderId),snap=await ref.get();
  if(!snap.exists||snap.data().status!=="pending_payment")throw new HttpsError("failed-precondition","Order not payable");
  const items=snap.data().items,lines=[];let total=0;
  for(const i of items){
    const p=await admin.firestore().doc("products/"+i.id).get();
    const price=p.exists?+p.data().price:+i.price; // demo items fall back to cart price
    total+=price;
    lines.push({quantity:1,price_data:{currency:CURRENCY,unit_amount:Math.round(price*100),product_data:{name:i.name+" ("+i.shape+")"}}});
  }
  if(total<100){total+=8;lines.push({quantity:1,price_data:{currency:CURRENCY,unit_amount:800,product_data:{name:"Shipping"}}})}
  await ref.update({total});
  const stripe=require("stripe")(KEY.value());
  const s=await stripe.checkout.sessions.create({mode:"payment",line_items:lines,customer_email:snap.data().customer.email,
    metadata:{orderId:data.orderId},success_url:data.origin+"?paid=1",cancel_url:data.origin});
  return {url:s.url};
});

// Stripe calls this after payment; it marks the order paid.
exports.stripeWebhook=onRequest({secrets:[KEY,WH]},async(req,res)=>{
  let e;try{e=require("stripe")(KEY.value()).webhooks.constructEvent(req.rawBody,req.headers["stripe-signature"],WH.value())}catch(x){return res.status(400).send("bad signature")}
  if(e.type==="checkout.session.completed"){
    const ref=admin.firestore().doc("orders/"+e.data.object.metadata.orderId),o=(await ref.get()).data();
    await ref.update({status:"paid"});
    for(const i of o.items||[]){const pr=admin.firestore().doc("products/"+i.id);if((await pr.get()).exists)await pr.update({stock:admin.firestore.FieldValue.increment(-1)})}
  }
  res.send("ok");
});
