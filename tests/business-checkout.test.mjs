import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import vm from 'node:vm';

// Dec 8 2026: Business plan checkout ($49 per location) and its webhook grant.
async function endpoint(name, {user = null, event = null, existingPrice = null} = {}) {
 const calls = {sessions: [], grants: [], pricesCreated: []}; let handler;
 const db = {auth: {getUser: async () => ({data: user ? {user} : null, error: user ? null : {message: 'no user'}})}, from(table) {
  const q = {select(){return q}, eq(){return q}, is(){return q}, ilike(){return q}, gte(){return q}, lt(){return q}, limit(){return q},
   insert(){return q}, update(){return q},
   upsert(row){ if (table === 'subscriptions') calls.grants.push(row); return q },
   single: async () => ({data: table === 'purchases' ? {id: 'p1'} : null}),
   maybeSingle: async () => ({data: null}), then(resolve){ return Promise.resolve({data: null, error: null}).then(resolve) }};
  return q; }};
 class Stripe { constructor(){
  this.prices = {list: async () => ({data: existingPrice ? [{id: existingPrice}] : []}), create: async p => { calls.pricesCreated.push(p); return {id: 'price_biz_new'} }};
  this.customers = {list: async () => ({data: []}), retrieve: async () => ({id: 'cus_qa', email: user?.email})};
  this.subscriptions = {retrieve: async () => ({items: {data: [{price: {id: 'price_biz_new', lookup_key: 'sos_business_4900'}}]}})};
  this.checkout = {sessions: {create: async c => { calls.sessions.push(c); return {id: 'cs_biz', url: 'https://checkout.stripe.com/biz'} }, retrieve: async () => event?.session, listLineItems: async () => ({data: []})}};
  this.webhooks = {constructEventAsync: async () => event};
 } }
 const bundle = await build({entryPoints: [`supabase/functions/${name}/index.ts`], bundle: true, write: false, platform: 'node', format: 'cjs', plugins: [{name: 'stubs', setup(b){
  b.onResolve({filter: /^https:|_shared\/(cors|errors)/}, a => ({path: a.path, namespace: 'stub'}));
  b.onLoad({filter: /.*/, namespace: 'stub'}, a => ({contents: a.path.includes('stripe@') ? 'export default globalThis.t.Stripe;' : a.path.includes('supabase-js') ? 'export const createClient=()=>globalThis.t.db;' : a.path.includes('http/server') ? 'export const serve=h=>globalThis.t.capture(h);' : a.path.includes('cors') ? 'export const handleCorsPreFlight=()=>null;export const getCorsHeaders=()=>({});' : 'export const createErrorResponse=e=>new Response(JSON.stringify({error:String(e)}),{status:500});'}));
 }}]});
 vm.runInNewContext(bundle.outputFiles[0].text, {t: {Stripe, db, capture: h => handler = h}, Deno: {env: {get: k => k === 'STRIPE_SECRET_KEY' ? 'sk_test_fake' : 'test'}}, Request, Response, Date, console: {log(){}, error(){}, warn(){}}});
 return {calls, request: async (body, headers = {}) => handler(new Request('https://example.test', {method: 'POST', headers: {'stripe-signature': 'qa', ...headers}, body: JSON.stringify(body)}))};
}

const owner = {id: 'u_owner', email: 'owner@example.test'};

test('business checkout is a $49 monthly subscription priced per location', async () => {
 const f = await endpoint('create-checkout', {user: owner});
 const r = await f.request({plan: 'business', locations: 3}, {Authorization: 'Bearer jwt'});
 assert.equal(r.status, 200);
 const s = f.calls.sessions[0];
 assert.equal(s.mode, 'subscription');
 assert.equal(s.line_items[0].quantity, 3);
 assert.equal(s.line_items[0].price, 'price_biz_new');
 assert.equal(s.metadata.purchase_type, 'business');
 assert.equal(s.subscription_data.metadata.locations, '3');
 assert.equal(f.calls.pricesCreated[0].unit_amount, 4900);
 assert.equal(f.calls.pricesCreated[0].recurring.interval, 'month');
 assert.equal(f.calls.pricesCreated[0].lookup_key, 'sos_business_4900');
});

test('business checkout reuses the existing price, clamps locations, and needs a signed-in account', async () => {
 const f = await endpoint('create-checkout', {user: owner, existingPrice: 'price_biz_existing'});
 await f.request({plan: 'business', locations: 500}, {Authorization: 'Bearer jwt'});
 assert.equal(f.calls.pricesCreated.length, 0);
 assert.equal(f.calls.sessions[0].line_items[0].price, 'price_biz_existing');
 assert.equal(f.calls.sessions[0].line_items[0].quantity, 50);
 const g = await endpoint('create-checkout');
 const r = await g.request({plan: 'business', locations: 1, fingerprint: 'qa-fingerprint'});
 assert.equal(r.status, 401);
 assert.equal(g.calls.sessions.length, 0);
});

test('paid business checkout grants plan business', async () => {
 const event = {id: 'evt_biz', type: 'checkout.session.completed', data: {object: {id: 'cs_biz', mode: 'subscription', status: 'complete', payment_status: 'paid', subscription: 'sub_biz', customer: 'cus_qa', amount_total: 14700, currency: 'usd', metadata: {fingerprint: 'qa-fingerprint', purchase_type: 'business'}}}};
 const f = await endpoint('stripe-webhook', {event});
 assert.equal((await f.request({})).status, 200);
 assert.equal(f.calls.grants.length, 1);
 assert.equal(f.calls.grants[0].plan, 'business');
 assert.equal(f.calls.grants[0].stripe_subscription_id, 'sub_biz');
});
