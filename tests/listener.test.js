import test from 'node:test';
import assert from 'node:assert/strict';
import {HandsFreeListener} from '../web/listener.js';

test('an old microphone permission rejection cannot stop a newer listener',async()=>{
  const originalWindow=Object.getOwnPropertyDescriptor(globalThis,'window');
  const originalNavigator=Object.getOwnPropertyDescriptor(globalThis,'navigator');
  let rejectOld,resolveNew;
  const old=new Promise((_,reject)=>rejectOld=reject);
  const next=new Promise(resolve=>resolveNew=resolve);
  let requests=0,stopped=0;
  Object.defineProperty(globalThis,'window',{configurable:true,value:{isSecureContext:true}});
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{mediaDevices:{getUserMedia:()=>++requests===1?old:next}}});
  const listener=new HandsFreeListener({onState:()=>{},onError:()=>{},getContext:()=>({}),shouldPause:()=>false,onUtterance:async()=>{}});
  try {
    const first=listener.start().catch(()=>{});
    listener.stop();
    const second=listener.start();
    rejectOld(new Error('Old permission denied'));
    await first;
    assert.equal(listener.active,true);
    listener.stop();
    resolveNew({getTracks:()=>[{stop:()=>stopped++}]});
    await second;
    assert.equal(stopped,1);
  } finally {
    listener.stop();
    resolveNew({getTracks:()=>[{stop:()=>{}}]});
    if(originalWindow)Object.defineProperty(globalThis,'window',originalWindow);else delete globalThis.window;
    if(originalNavigator)Object.defineProperty(globalThis,'navigator',originalNavigator);else delete globalThis.navigator;
  }
});
