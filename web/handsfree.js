// Pure voice policy and bounded PCM processing; no network or browser globals here.
export function parseVoiceIntent(text, {now=Date.now(), armedUntil=0, pending=false, approvalId=null, capturedApprovalId=null}={}) {
  const clean = text.trim();
  const wake = clean.match(/^hey[\s,]+(?:agamemnon|aga)(?=$|[\s,.!?:;])/i);
  const remainder = wake ? clean.slice(wake[0].length).replace(/^[\s,.!?:;]+/, '').trim() : clean;
  const phrase = remainder.toLowerCase().replace(/[.!?,;:]+$/g,'').trim();
  if (wake && ['cancel','stop','stop listening'].includes(phrase)) return {kind:phrase === 'stop listening' ? 'off' : 'cancel'};
  if (wake && !phrase) return {kind:'wake'};
  const sameAction=approvalId && approvalId===capturedApprovalId;
  if (wake && pending && sameAction && phrase === 'allow once') return {kind:'approve'};
  if (wake && pending && sameAction && phrase === 'decline action') return {kind:'deny'};
  if (pending || ['allow once','decline action'].includes(phrase)) return {kind:'ignore'};
  if ((wake || now < armedUntil) && remainder) return {kind:'command',text:remainder};
  return {kind:'ignore'};
}

export function voiceIntentForRecording(text,captured,current) {
  if(!captured || !current.active || captured.sessionId!==current.sessionId)return {kind:'ignore'};
  return parseVoiceIntent(text,{
    now:captured.startedAt,armedUntil:captured.armedUntil,
    pending:!!current.pending,approvalId:current.pending?.id,capturedApprovalId:captured.approvalId
  });
}

export class Segmenter {
  constructor(sampleRate, {threshold=0.012, silenceMs=900, maxSeconds=15}={}) {
    this.rate=sampleRate; this.threshold=threshold; this.silenceLimit=sampleRate*silenceMs/1000;
    this.maximum=sampleRate*maxSeconds; this.reset();
  }
  reset() { this.active=false; this.frames=[]; this.pre=[]; this.preSamples=0; this.total=0; this.silent=0; this.voiced=0; }
  push(samples) {
    let sum=0; for(const sample of samples) sum+=sample*sample;
    const voiced=Math.sqrt(sum/samples.length)>=this.threshold;
    if (!this.active) {
      if(!voiced) {
        this.pre.push(samples.slice()); this.preSamples+=samples.length;
        while(this.preSamples > this.rate*0.3 && this.pre.length>1) this.preSamples-=this.pre.shift().length;
        return null;
      }
      this.active=true; this.frames=this.pre; this.total=this.preSamples; this.pre=[]; this.preSamples=0;
    }
    this.frames.push(samples.slice()); this.total+=samples.length;
    if(voiced) {this.silent=0; this.voiced+=samples.length;} else this.silent+=samples.length;
    if(this.silent < this.silenceLimit && this.total < this.maximum) return null;
    const output=this.voiced >= this.rate*0.2 ? new Float32Array(this.total) : null;
    if(output) {let offset=0; for(const frame of this.frames) {output.set(frame,offset);offset+=frame.length;}}
    this.reset(); return output;
  }
}

export function encodeWav(samples, sampleRate) {
  const buffer=new ArrayBuffer(44+samples.length*2), view=new DataView(buffer);
  const string=(offset,value)=>{for(let i=0;i<value.length;i++)view.setUint8(offset+i,value.charCodeAt(i));};
  string(0,'RIFF');view.setUint32(4,36+samples.length*2,true);string(8,'WAVE');string(12,'fmt ');
  view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,sampleRate,true);
  view.setUint32(28,sampleRate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);
  string(36,'data');view.setUint32(40,samples.length*2,true);
  samples.forEach((value,index)=>{const clamped=Math.max(-1,Math.min(1,value));view.setInt16(44+index*2,clamped<0?clamped*32768:clamped*32767,true);});
  return buffer;
}
