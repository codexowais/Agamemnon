'use strict';
import {voiceIntentForRecording} from './handsfree.js';
import {HandsFreeListener} from './listener.js';
const $ = (id) => document.getElementById(id);
let token = sessionStorage.getItem('aga-token') || '';
let sid = sessionStorage.getItem('aga-session') || '';
let current = null, busy = false, recorder = null, recordingTimer = null, micStream = null;
let voiceEpoch = 0, spokenCount = 0;
let armedUntil=0, speechMutedUntil=0, lastSpokenApproval='';
const handsFree = new HandsFreeListener({
  onUtterance: handleHandsFree,
  onError: message => notice(message),
  getContext: () => ({approvalId:current?.pending?.id || null,sessionId:sid,startedAt:Date.now(),armedUntil}),
  shouldPause: () => !!window.speechSynthesis?.speaking || Date.now()<speechMutedUntil,
  onState: text => {
    $('listeningState').textContent=text;
    $('handsFree').textContent=handsFree.active ? 'Disable hands-free' : 'Enable hands-free';
    $('handsFree').setAttribute('aria-pressed',String(handsFree.active));
    document.body.classList.toggle('handsfree-active',handsFree.active);
    setBusy(busy);
  }
});
const fragment = new URLSearchParams(location.hash.slice(1));
if (fragment.has('token')) { token = fragment.get('token'); history.replaceState(null, '', location.pathname); }
$('token').value = token;

function notice(text = '') { $('notice').textContent = text; $('notice').hidden = !text; }
async function api(path, body, method) {
  const headers = { Authorization: `Bearer ${token}` };
  const options = { method: method || (body === undefined ? 'GET' : 'POST'), headers };
  if (body !== undefined) { headers['Content-Type'] = 'application/json'; options.body = JSON.stringify(body); }
  const response = await fetch('/api' + path, options);
  const data = await response.json();
  if (!response.ok) throw new Error(typeof data.detail === 'string' ? data.detail : 'Request was not accepted. Check the input and try again.');
  return data;
}
function setBusy(value, label) {
  busy = value; document.body.classList.toggle('busy', value);
  $('send').disabled = value || !token || !!current?.pending || !!recorder;
  $('mic').disabled = value || !token || !!current?.pending || handsFree.active;
  $('handsFree').disabled = !token || !!recorder;
  $('newChat').disabled = value || !!recorder;
  $('freshChat').disabled = value || !!recorder || !token;
  $('processing').hidden = !value;
  $('processing').textContent = label || 'Aga is thinking on your PC…';
  $('stop').disabled = !value && !current?.pending && !recorder && !handsFree.active;
  $('activity').textContent = label || (value ? 'Aga is thinking…' : 'Ready when you are');
}
function speak(text, force=false) {
  if ((!$('speak').checked && !force) || !('speechSynthesis' in window)) return Promise.resolve();
  const voices = speechSynthesis.getVoices().filter(v => v.localService);
  const voice = voices.find(v => v.lang.startsWith('en')) || voices[0];
  if (!voice) { notice('No local speech voice is available in this browser. Text replies still work.'); return Promise.resolve(); }
  const utterance = new SpeechSynthesisUtterance(text.slice(0, 2500));
  utterance.voice = voice; utterance.rate = 1;
  speechSynthesis.cancel();speechMutedUntil=Infinity;
  return new Promise(resolve=>{
    const finish=()=>{speechMutedUntil=Date.now()+800;resolve();};
    utterance.onend=finish;utterance.onerror=finish;
    speechSynthesis.speak(utterance);
  });
}
function render(data) {
  current = data;
  $('messages').replaceChildren();
  document.body.classList.toggle('has-chat', data.events.length > 0);
  data.events.forEach(event => {
    const node = document.createElement('article'); node.className = 'message ' + event.kind;
    if (event.kind === 'user' || event.kind === 'assistant') {
      const label = document.createElement('div'); label.className = 'label'; label.textContent = event.kind === 'user' ? 'YOU' : 'AGA'; node.append(label);
    }
    const content = document.createElement('span'); content.textContent = event.text; node.append(content);
    if (event.kind === 'tool') {
      const details = document.createElement('details'), summary = document.createElement('summary'), pre = document.createElement('pre');
      summary.textContent = 'View result'; pre.textContent = JSON.stringify(event.result, null, 2); details.append(summary, pre); node.append(details);
    }
    $('messages').append(node);
  });
  $('approval').hidden = !data.pending;
  if (data.pending) { $('actionName').textContent = data.pending.name.replaceAll('_', ' '); $('actionArgs').textContent = JSON.stringify(data.pending.arguments, null, 2); }
  if(data.pending && handsFree.active && data.pending.id!==lastSpokenApproval) {
    lastSpokenApproval=data.pending.id;
    speak(`I need your approval to ${data.pending.name.replaceAll('_',' ')}. ${JSON.stringify(data.pending.arguments).slice(0,400)}. Review the action on screen, then say Hey Aga, allow once, or Hey Aga, decline action.`,true);
  }
  const replies = data.events.filter(e => e.kind === 'assistant');
  if (replies.length > spokenCount && data.state === 'idle') speak(replies.at(-1).text);
  spokenCount = replies.length;
  setBusy(data.state === 'thinking');
  requestAnimationFrame(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }));
}
async function connect() {
  stopHandsFree();
  token = $('token').value.trim();
  if (!token) { $('pairStatus').textContent = 'Paste the pairing token from the launcher.'; return; }
  $('pair').disabled = true; $('pairStatus').textContent = 'Connecting…';
  try {
    const status = await api('/status'); sessionStorage.setItem('aga-token', token);
    $('connection').querySelector('span').textContent = status.model_ready ? 'Local engine online' : 'Model unavailable';
    $('engineDetails').replaceChildren();
    Object.entries({Model: status.model, Reasoning: status.model_ready ? 'Ready · on this PC' : 'Start Ollama / install the configured model', Voice: status.voice_ready ? 'Ready · offline transcription' : 'Run setup.ps1 to download the speech model', Folders: status.folders.join('\n')}).forEach(([key,value]) => {
      const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = key; dd.textContent = value; $('engineDetails').append(dt,dd);
    });
    if (sid) { try { render(await api('/sessions/' + sid)); } catch { sid = ''; } }
    if (!sid) { const data = await api('/sessions', {}, 'POST'); sid = data.id; sessionStorage.setItem('aga-session', sid); render(data); }
    $('pairStatus').textContent = 'Connected. This token stays in this browser tab for this session.';
    $('settings').close(); notice(status.model_ready ? '' : 'Ollama’s configured model is unavailable. Start Ollama, then reconnect.');
  } catch (error) { $('pairStatus').textContent = error.message; notice(error.message); token = ''; setBusy(false); }
  finally { $('pair').disabled = false; }
}
async function send(text) {
  text = text.trim(); if (!text || busy || current?.pending || recorder) return;
  if (!token || !sid) { $('settings').showModal(); return; }
  $('prompt').value = ''; notice(); setBusy(true);
  const requestSid=sid;
  const optimistic = structuredClone(current); optimistic.events.push({kind:'user',text}); optimistic.state = 'thinking'; render(optimistic);
  try { const data=await api(`/sessions/${requestSid}/message`, {text});if(sid===requestSid)render(data); }
  catch (error) { if(sid===requestSid){notice(error.message);setBusy(false);} }
}
async function approve(allow) {
  if (!current?.pending || busy) return;
  const id = current.pending.id; $('approve').disabled = $('deny').disabled = true; setBusy(true);
  const requestSid=sid;
  try { const data=await api(`/sessions/${requestSid}/approve`, {id,allow});if(sid===requestSid)render(data); }
  catch (error) { if(sid===requestSid){notice(error.message);try{const data=await api(`/sessions/${requestSid}`);if(sid===requestSid)render(data);}catch{}setBusy(false);} }
  finally { $('approve').disabled = $('deny').disabled = false; }
}
async function transcribe(blob) {
  const epoch = voiceEpoch; setBusy(true, 'Listening back…'); notice('Transcribing locally on your PC…');
  try {
    if (blob.size > 12 * 1024 * 1024) throw new Error('Please use a recording under 12 MB and 90 seconds.');
    const response = await fetch('/api/transcribe', {method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':blob.type || 'application/octet-stream'},body:blob});
    const data = await response.json(); if (!response.ok) throw new Error(data.detail || 'Transcription failed');
    if (epoch !== voiceEpoch) return;
    setBusy(false); notice();
    if (data.text.trim()) { $('prompt').value = data.text; notice('Voice transcribed. Check the words, then send to Aga.'); $('prompt').focus(); }
    else notice('No speech detected. Try speaking closer to the microphone.');
  } catch (error) { if (epoch === voiceEpoch) notice(error.message); }
  finally { if (epoch === voiceEpoch) setBusy(false); }
}
async function toggleMic() {
  if (recorder?.state === 'recording') { recorder.stop(); return; }
  if (busy || handsFree.active) return;
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) { notice('Microphone needs localhost or trusted HTTPS. For your phone, use start.ps1 -Lan and follow the certificate instructions.'); return; }
  if (!window.MediaRecorder) { notice('Recording is unavailable in this browser. Upload an audio file in settings.'); return; }
  try {
    window.speechSynthesis?.cancel(); micStream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
    const preferred = ['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(type => MediaRecorder.isTypeSupported(type));
    recorder = new MediaRecorder(micStream, preferred ? {mimeType:preferred} : undefined);
    const chunks = [], epoch = voiceEpoch, activeRecorder = recorder;
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    recorder.onstop = () => {
      clearTimeout(recordingTimer); micStream?.getTracks().forEach(track => track.stop()); micStream = null;
      document.body.classList.remove('recording'); $('mic').setAttribute('aria-label','Record voice command'); recorder = null;
      if (epoch === voiceEpoch) transcribe(new Blob(chunks,{type:activeRecorder.mimeType})); else setBusy(false);
    };
    recorder.start(); setBusy(false); document.body.classList.add('recording'); $('mic').setAttribute('aria-label','Finish recording'); $('stop').disabled = false;
    notice('Listening… Tap the microphone again when finished.');
    recordingTimer = setTimeout(() => { if (recorder?.state === 'recording') recorder.stop(); },60000);
  } catch (error) { micStream?.getTracks().forEach(track => track.stop()); notice('Microphone unavailable: ' + error.message); }
}
$('composer').addEventListener('submit',event => {event.preventDefault(); send($('prompt').value);});
$('prompt').addEventListener('keydown',event => {if(event.key === 'Enter' && !event.shiftKey){event.preventDefault();send($('prompt').value);}});
document.querySelectorAll('[data-prompt]').forEach(button => button.addEventListener('click',() => send(button.dataset.prompt)));
$('settingsButton').onclick = $('connection').onclick = () => $('settings').showModal();
$('conversationTab').onclick = () => window.scrollTo({top:0,behavior:'smooth'});
$('pair').onclick = connect;
$('mic').onclick = toggleMic;
$('approve').onclick = () => approve(true); $('deny').onclick = () => approve(false);
async function cancelTask() {voiceEpoch++;armedUntil=0;window.speechSynthesis?.cancel();speechMutedUntil=Date.now()+800;if(recorder?.state==='recording')recorder.stop();try{if(sid)render(await api(`/sessions/${sid}/cancel`,{},'POST'));}catch(error){notice(error.message);}setBusy(false);}
$('stop').onclick = async () => {stopHandsFree();await cancelTask();};
$('newChat').onclick = async () => {stopHandsFree();voiceEpoch++;setBusy(true);try{if(sid)await api(`/sessions/${sid}/cancel`,{},'POST');const data=await api('/sessions',{},'POST');sid=data.id;sessionStorage.setItem('aga-session',sid);spokenCount=0;render(data);notice();}catch(error){notice(error.message);setBusy(false);}};
$('freshChat').onclick = () => $('newChat').onclick();
$('unpair').onclick = async () => {stopHandsFree();voiceEpoch++;if(recorder?.state==='recording')recorder.stop();if(sid){try{await api(`/sessions/${sid}/cancel`,{},'POST');}catch{}}sessionStorage.removeItem('aga-token');sessionStorage.removeItem('aga-session');location.reload();};
$('audioFile').onchange = event => {const file=event.target.files[0];if(file && token && !busy){stopHandsFree();$('settings').close();transcribe(file);}event.target.value='';};
function stopHandsFree() {armedUntil=0;handsFree.stop();window.speechSynthesis?.cancel();speechMutedUntil=Date.now()+800;}
async function handleHandsFree(blob,context,signal) {
  const response=await fetch('/api/transcribe',{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'audio/wav'},body:blob,signal});
  const data=await response.json();
  if(!response.ok)throw new Error(data.detail || 'Voice recognition failed');
  if(!handsFree.active || signal.aborted)return;
  const intent=voiceIntentForRecording(data.text,context,{sessionId:sid,active:handsFree.active,pending:current?.pending});
  if(intent.kind==='ignore')return;
  notice(`Heard: ${data.text}`);
  if(intent.kind==='off'){stopHandsFree();return;}
  if(intent.kind==='cancel'){cancelTask();return;}
  if(intent.kind==='wake') {
    if(current?.pending){speak('Review the pending action. Say Hey Aga, allow once, or Hey Aga, decline action.',true);return;}
    if(busy){speak('I am working. Say Hey Aga, cancel to stop.',true);return;}
    await speak('I am listening.',true);
    if(handsFree.active && !signal.aborted)armedUntil=Date.now()+8000;
    return;
  }
  armedUntil=0;
  if(intent.kind==='approve' || intent.kind==='deny') {
    if(!context?.approvalId || context.approvalId!==current?.pending?.id){notice('The pending action changed. Review it and repeat your approval.');return;}
    approve(intent.kind==='approve');return;
  }
  if(intent.kind==='command') {
    if(busy){notice('Aga is working. Say “Hey Aga, cancel” to stop the current task.');return;}
    send(intent.text);
  }
}
$('handsFree').onclick=async()=>{
  if(handsFree.active){stopHandsFree();return;}
  if(!token || !sid){$('settings').showModal();return;}
  armedUntil=0;lastSpokenApproval='';$('speak').checked=true;
  try{await handsFree.start();notice('Hands-free is on. Say “Hey Aga” followed by your request.');}
  catch(error){notice(error.message);}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden && handsFree.active){stopHandsFree();notice('Hands-free switched off because this tab is no longer visible.');}});
window.addEventListener('beforeunload',()=>{handsFree.stop();micStream?.getTracks().forEach(track=>track.stop());window.speechSynthesis?.cancel();});
if(token)connect();else{setBusy(false);$('settings').showModal();}
