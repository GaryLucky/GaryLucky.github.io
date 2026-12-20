import test from 'node:test';
import assert from 'node:assert/strict';
import {projectCache,ttl} from '../js/projects.js';

const pins = [{path:'/GaryLucky/AstraOps',description:'',language:'Python'}];
function storage(t, value) {
  const old = Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:()=>value,
    setItem:(_,data)=>{value=data;}
  }});
  t.after(()=>{
    if (old) Object.defineProperty(globalThis,'localStorage',old);
    else delete globalThis.localStorage;
  });
  return ()=>value;
}

test('缓存命中不发请求，过期后重取，手动刷新可更新为空列表',async t=>{
  storage(t);
  let now=1000000;
  t.mock.method(Date,'now',()=>now);
  const calls=[];
  const load=async manual=>{calls.push(manual); return manual ? [] : pins;};
  await projectCache(load).refresh();
  const cache=projectCache(load);
  now+=ttl-1;
  assert.deepEqual((await cache.refresh()).items,pins);
  assert.deepEqual(calls,[false]);
  now++;
  await cache.refresh();
  await cache.refresh(true);
  assert.deepEqual((await projectCache(load).refresh()).items,[]);
  assert.deepEqual(calls,[false,false,true]);
});

test('过期缓存仍可回退，网络故障或非法数据不延长缓存',async t=>{
  const old=JSON.stringify({time:1,items:pins});
  const saved=storage(t,old);
  let count=0;
  const cache=projectCache(async ()=>{
    if (++count===1) throw Error('offline');
    return [{...pins[0],path:'//example.com/x'}];
  });
  const first=cache.refresh();
  assert.equal(first,cache.refresh());
  await assert.rejects(first,/offline/);
  await assert.rejects(cache.refresh(),/格式异常/);
  assert.deepEqual(cache.current.items,pins);
  assert.equal(saved(),old);
});

test('缓存损坏或禁止写入时仍能读取并复用内存数据',async t=>{
  storage(t,'bad json');
  localStorage.setItem=()=>{throw Error('blocked');};
  let count=0;
  const cache=projectCache(async ()=>{count++;return pins;});
  await cache.refresh();
  assert.deepEqual((await cache.refresh()).items,pins);
  assert.equal(count,1);
});
