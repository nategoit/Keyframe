import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createChapaSandbox, newReference, finalizeSandbox } from '../billing/chapa.mjs';
const key='CHASECK_TEST-not-a-real-key', origin='https://preview.example.com';
const invoice={ref:newReference(),amountMinor:3000000,currency:'ETB',status:'pending',mode:'sandbox'};
const ok={status:'success',data:{status:'success',tx_ref:invoice.ref,amount:'30000.00',currency:'ETB',mode:'test'}};
const client=data=>createChapaSandbox({key,origin,fetchImpl:async()=>Response.json(data)});
test('requires sandbox key and HTTPS origin',()=>{assert.throws(()=>createChapaSandbox({key:'CHASECK-live',origin}));assert.throws(()=>createChapaSandbox({key,origin:'http://example.com'}));});
test('initializes an ETB checkout with server amount, unique reference and secured origin',async()=>{
 const provider=createChapaSandbox({key,origin,fetchImpl:async(url,req)=>{
 assert.equal(url,'https://api.chapa.co/v1/transaction/initialize');const body=JSON.parse(req.body);
 assert.equal(body.amount,'30000.00');assert.equal(body.tx_ref,invoice.ref);assert.equal(new URL(body.return_url).origin,origin);
 return Response.json({status:'success',data:{checkout_url:'https://checkout.chapa.co/test'}});
 }});
 assert.equal(await provider.initialize({...invoice,email:'demo@example.com'}),'https://checkout.chapa.co/test');
 await assert.rejects(client({status:'success',data:{checkout_url:'https://not-chapa.example/test'}}).initialize({...invoice,email:'demo@example.com'}));
});
test('only exact successful provider-side matches count',async()=>{
 assert.equal(await client(ok).verify(invoice),true);
 for(const patch of [{amount:'29999.99'},{currency:'USD'},{mode:'live'},{status:'pending'},{tx_ref:newReference()}])
 assert.equal(await client({...ok,data:{...ok.data,...patch}}).verify(invoice),false);
});
test('reconciles with one atomic update and skips non-sandbox or terminal invoices',async()=>{
 let updates=0;
 const updateVerified=async()=>++updates===1;
 const obj={invoice,provider:client(ok),updateVerified};
 assert.equal(await finalizeSandbox(obj),'verified');
 assert.equal(await finalizeSandbox(obj),'already-verified');
 assert.equal(await finalizeSandbox({...obj,invoice:{...invoice,mode:'live'}}),'not-found');
 assert.equal(await finalizeSandbox({...obj,invoice:{...invoice,status:'expired'}}),'not-pending');
 assert.equal(updates,2);
});
