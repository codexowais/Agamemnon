import test from 'node:test';
import assert from 'node:assert/strict';
import {parseVoiceIntent, voiceIntentForRecording, Segmenter, encodeWav} from '../web/handsfree.js';

test('ordinary speech and embedded wake phrases cannot trigger commands', () => {
  for (const text of ['open notepad', 'they said hey Aga open notepad', 'hey agatha open notepad']) {
    assert.equal(parseVoiceIntent(text, {now:1000}).kind, 'ignore');
  }
});
test('wake command preserves dictated case and content', () => {
  assert.deepEqual(parseVoiceIntent('Hey Aga, type Hello WORLD.', {now:1000}), {kind:'command', text:'type Hello WORLD.'});
  assert.equal(parseVoiceIntent('Hey Agamemnon!', {now:1000}).kind, 'wake');
});
test('follow-up command expires after eight seconds', () => {
  assert.equal(parseVoiceIntent('open notepad', {now:7999, armedUntil:8000}).kind, 'command');
  assert.equal(parseVoiceIntent('open notepad', {now:8001, armedUntil:8000}).kind, 'ignore');
});
test('voice approvals require exact wake-prefixed phrases and a pending action', () => {
  assert.equal(parseVoiceIntent('Hey Aga, allow once.', {pending:true,approvalId:'one',capturedApprovalId:'one'}).kind, 'approve');
  assert.equal(parseVoiceIntent('Hey Aga, decline action.', {pending:true,approvalId:'one',capturedApprovalId:'one'}).kind, 'deny');
  for (const text of ['allow once', 'yes', 'Hey Aga allow once and send it', 'Hey Aga do it']) {
    assert.equal(parseVoiceIntent(text, {pending:true, armedUntil:8000, now:1000}).kind, 'ignore');
  }
  assert.equal(parseVoiceIntent('Hey Aga allow once', {pending:false}).kind, 'ignore');
  assert.equal(parseVoiceIntent('Hey Aga cancel', {pending:true}).kind, 'cancel');
});
test('voice cannot approve a different action than the one present at speech start', () => {
  assert.equal(parseVoiceIntent('Hey Aga allow once', {pending:true,approvalId:'two',capturedApprovalId:'one'}).kind,'ignore');
  assert.equal(parseVoiceIntent('Hey Aga allow once', {pending:true,approvalId:'two',capturedApprovalId:null}).kind,'ignore');
});
test('silence does not create an utterance; speech completes after silence', () => {
  const segmenter = new Segmenter(1000);
  const quiet = new Float32Array(100), loud = new Float32Array(100).fill(0.1);
  for(let i=0;i<20;i++) assert.equal(segmenter.push(quiet), null);
  for(let i=0;i<5;i++) assert.equal(segmenter.push(loud), null);
  let result;
  for(let i=0;i<10;i++) result = segmenter.push(quiet) || result;
  assert.ok(result.length >= 1400 && result.length <= 1800);
});
test('continuous noise is bounded and reset discards previous audio', () => {
  const segmenter = new Segmenter(1000);
  let result;
  for(let i=0;i<200;i++) { const value = segmenter.push(new Float32Array(100).fill(0.1)); if(value) {result=value;break;} }
  assert.ok(result.length <= 15300);
  segmenter.reset();
  for(let i=0;i<20;i++) assert.equal(segmenter.push(new Float32Array(100)), null);
});
test('WAV encoder preserves sample rate, clips amplitudes and writes valid lengths', () => {
  const data = encodeWav(new Float32Array([-2,0,2]), 16000);
  const view = new DataView(data);
  assert.equal(new TextDecoder().decode(new Uint8Array(data,0,4)), 'RIFF');
  assert.equal(view.getUint32(24,true),16000);
  assert.equal(view.getUint32(40,true),6);
  assert.equal(view.getInt16(44,true),-32768);
  assert.equal(view.getInt16(48,true),32767);
});
test('a command spoken in the follow-up window survives slow transcription',()=>{
  const captured={sessionId:'one',startedAt:7000,armedUntil:8000,approvalId:null};
  const result=voiceIntentForRecording('open notepad',captured,{sessionId:'one',active:true,pending:null});
  assert.deepEqual(result,{kind:'command',text:'open notepad'});
});
test('old-session or disabled-listener recordings cannot dispatch requests',()=>{
  const captured={sessionId:'old',startedAt:1000,armedUntil:8000,approvalId:null};
  assert.equal(voiceIntentForRecording('Hey Aga open notepad',captured,{sessionId:'new',active:true}).kind,'ignore');
  assert.equal(voiceIntentForRecording('Hey Aga open notepad',captured,{sessionId:'old',active:false}).kind,'ignore');
});
