import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import vm from 'node:vm';

// Dec 8 2026: abandoned-checkout reminders. Checkout sessions ask for Stripe's recovery link and
// promotional consent, and fall back to a plain session if Stripe refuses those options.
async function checkout(refuse) {
 const sessions=[];let handler;
 const q={select(){return q},eq(){return q},is(){return q},gte(){return q},limit(){return q},insert(){return q},update(){return q},
  single:async()=>({data:{id:'p1'}}),maybeSingle:async()=>({data:null}),then(r){return Promise.resolve({data:null,error:null}).then(r)}};
 const db={auth:{getUser:async()=>({data:null})},from(){return q}};
 class Stripe{constructor(){this.customers={list:async()=>({data:[]})};this.checkout={sessions:{create:async c=>{sessions.push(c);if(refuse&&c.after_expiration){const e=new Error('Received unknown parameter: after_expiration');e.param='after_expiration';throw e;}return{id:'cs_qa',url:'https://checkout.stripe.com/qa'}}}};}}
 const bundle=await build({entryPoints:['supabase/functions/create-checkout/index.ts'],bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'stub',setup(b){
  b.onResolve({filter:/^https:|_shared\/(cors|errors)/},a=>({path:a.path,namespace:'stub'}));
  b.onLoad({filter:/.*/,namespace:'stub'},a=>({contents:a.path.includes('stripe@')?'export default globalThis.t.Stripe;':a.path.includes('supabase-js')?'export const createClient=()=>globalThis.t.db;':a.path.includes('http/server')?'export const serve=h=>globalThis.t.capture(h);':a.path.includes('cors')?'export const handleCorsPreFlight=()=>null;export const getCorsHeaders=()=>({});':'export const createErrorResponse=e=>new Response(JSON.stringify({error:String(e)}),{status:500});'}));
 }}]});
 vm.runInNewContext(bundle.outputFiles[0].text,{t:{Stripe,db,capture:h=>handler=h},Deno:{env:{get:k=>k==='STRIPE_SECRET_KEY'?'sk_test_fake':'test'}},Request,Response,Date,console:{log(){},error(){},warn(){}}});
 const res=await handler(new Request('https://example.test',{method:'POST',body:JSON.stringify({plan:'single',fingerprint:'qa-fingerprint'})}));
 return {res,sessions};
}
test('checkout asks Stripe for a recovery link and promotional consent',async()=>{
 const {res,sessions}=await checkout(false);assert.equal(res.status,200);
 assert.equal(sessions.length,1);assert.equal(sessions[0].after_expiration.recovery.enabled,true);assert.equal(sessions[0].consent_collection.promotions,'auto');
});
test('if Stripe refuses the recovery options, checkout still opens without them',async()=>{
 const {res,sessions}=await checkout(true);assert.equal(res.status,200);
 assert.equal(sessions.length,2);assert.equal(sessions[1].after_expiration,undefined);assert.equal(sessions[1].consent_collection,undefined);
});
