import assert from 'node:assert/strict';

// Exact enumeration: fresh 200-slot box, target obtained => stop, no resets.
export function targetModel(cap = 200, budget = 200) {
  assert(Number.isInteger(cap) && cap >= 1 && cap <= 200);
  assert(Number.isInteger(budget) && budget >= 1 && budget <= 200);
  const outcomes = Array.from({length: 200}, (_, i) => ({
    paid: Math.min(i + 1, cap, budget),
    success: Math.min(i + 1, cap) <= budget
  }));
  return {
    cap, budget,
    meanCards: outcomes.reduce((s, x) => s + x.paid, 0) / 200,
    successRate: outcomes.filter(x => x.success).length / 200,
    q95: [...outcomes].sort((a,b) => a.paid-b.paid)[189].paid
  };
}
export function anyCoreCDF(n) {
  if (n > 196) return 1;
  return 1 - [0,1,2,3].reduce((p,i) => p * (200-n-i)/(200-i), 1);
}
assert.equal(targetModel().meanCards, 100.5);
assert.equal(targetModel(151).meanCards, 94.375);
assert.equal(targetModel(131).meanCards, 88.425);
assert.equal(targetModel(171).meanCards, 98.325);
assert.equal(targetModel(151, 100).successRate, 0.5);
assert.equal(targetModel(151, 150).successRate, 0.75);
assert.equal(targetModel(151, 151).successRate, 1);
assert.equal(targetModel(200, 151).successRate, 0.755);
assert.equal(targetModel().q95, 190);
const anyCoreMean = Array.from({length:200}, (_,n) => 1-anyCoreCDF(n)).reduce((a,b)=>a+b,0);
assert(Math.abs(anyCoreMean - 40.2) < 1e-9);
let anyCoreQ95=0;
while(anyCoreCDF(anyCoreQ95)<0.95) anyCoreQ95++;
assert.equal(anyCoreQ95,105);
const completeCDF=n=>n<4?0:n*(n-1)*(n-2)*(n-3)/(200*199*198*197);
assert.equal((completeCDF(100)*100).toFixed(1),'6.1');
assert.equal((completeCDF(150)*100).toFixed(1),'31.3');
assert(completeCDF(168)<0.5 && completeCDF(169)>=0.5);
assert(completeCDF(197)<0.95 && completeCDF(198)>=0.95);
assert.equal(4*201/5,160.8);
assert.equal(60+112+24+4,200);
console.log(JSON.stringify({
  baseline:targetModel(), candidates:[131,151,171].map(t=>targetModel(t)),
  budgets:[100,150,151].map(b=>({old:targetModel(200,b),wish:targetModel(151,b)})),
  anyCore:{meanCards:anyCoreMean,q95:anyCoreQ95},
  requiredEntrantIncrease:100.5/94.375-1,
  note:'Model assumptions, not observed player statistics. No free cards, reset, double reward, or price response.'
}, null, 2));
