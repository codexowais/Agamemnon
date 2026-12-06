'use strict';
const $ = (id) => document.getElementById(id);
let token = sessionStorage.getItem('aga-token') || '';
let sid = sessionStorage.getItem('aga-session') || '';
let current = null, busy = false, recorder = null, recordingTimer = null, micStream = null;
let voiceEpoch = 0, spokenCount = 0;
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
  $('mic').disabled = value || !token || !!current?.pending;
  $('newChat').disabled = value || !!recorder;
  $('freshChat').disabled = value || !!recorder || !token;
  $('processing').hidden = !value;
  $('processing').textContent = label || 'Aga is thinking on your PC…';
  $('stop').disabled = !value && !current?.pending && !recorder;
  $('activity').textContent = label || (value ? 'Aga is thinking…' : 'Ready when you are');
}
function speak(text) {
  if (!$('speak').checked || !('speechSynthesis' in window)) return;
  const voices = speechSynthesis.getVoices().filter(v => v.localService);
  const voice = voices.find(v => v.lang.startsWith('en')) || voices[0];
  if (!voice) { notice('No local speech voice is available in this browser. Text replies still work.'); return; }
  const utterance = new SpeechSynthesisUtterance(text.slice(0, 2500));
  utterance.voice = voice; utterance.rate = 1; speechSynthesis.speak(utterance);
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
  const replies = data.events.filter(e => e.kind === 'assistant');
  if (replies.length > spokenCount && data.state === 'idle') speak(replies.at(-1).text);
  spokenCount = replies.length;
  setBusy(data.state === 'thinking');
  requestAnimationFrame(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }));
}
async function connect() {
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
  const optimistic = structuredClone(current); optimistic.events.push({kind:'user',text}); optimistic.state = 'thinking'; render(optimistic);
  try { render(await api(`/sessions/${sid}/message`, {text})); }
  catch (error) { notice(error.message); setBusy(false); }
}
async function approve(allow) {
  if (!current?.pending || busy) return;
  const id = current.pending.id; $('approve').disabled = $('deny').disabled = true; setBusy(true);
  try { render(await api(`/sessions/${sid}/approve`, {id,allow})); }
  catch (error) { notice(error.message); try { render(await api(`/sessions/${sid}`)); } catch {} setBusy(false); }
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
  if (busy) return;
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
$('stop').onclick = async () => {voiceEpoch++; window.speechSynthesis?.cancel(); if(recorder?.state === 'recording')recorder.stop(); try{if(sid)render(await api(`/sessions/${sid}/cancel`,{},'POST'));}catch(error){notice(error.message);}setBusy(false);};
$('newChat').onclick = async () => {try{if(sid)await api(`/sessions/${sid}/cancel`,{},'POST');const data=await api('/sessions',{},'POST');sid=data.id;sessionStorage.setItem('aga-session',sid);spokenCount=0;render(data);notice();}catch(error){notice(error.message);}};
$('freshChat').onclick = () => $('newChat').onclick();
$('unpair').onclick = async () => {voiceEpoch++;if(recorder?.state==='recording')recorder.stop();if(sid){try{await api(`/sessions/${sid}/cancel`,{},'POST');}catch{}}sessionStorage.removeItem('aga-token');sessionStorage.removeItem('aga-session');location.reload();};
$('audioFile').onchange = event => {const file=event.target.files[0];if(file && token && !busy){$('settings').close();transcribe(file);}event.target.value='';};
window.addEventListener('beforeunload',()=>{micStream?.getTracks().forEach(track=>track.stop());window.speechSynthesis?.cancel();});
if(token)connect();else{setBusy(false);$('settings').showModal();}
