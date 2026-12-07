import {Segmenter,encodeWav} from './handsfree.js';

export class HandsFreeListener {
  constructor({onUtterance,onState,onError,getContext,shouldPause}) {
    Object.assign(this,{onUtterance,onState,onError,getContext,shouldPause});
    this.active=false;this.generation=0;this.processing=false;
  }
  async start() {
    if(this.active)return;
    if(!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) throw new Error('Hands-free mode requires localhost or trusted HTTPS.');
    const generation=++this.generation;
    this.active=true;this.onState('Starting microphone…');
    try {
      const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1},video:false});
      if(generation!==this.generation){stream.getTracks().forEach(t=>t.stop());return;}
      this.stream=stream;
      const context=new AudioContext();this.context=context;
      await context.audioWorklet.addModule(new URL('./pcm-worklet.js',import.meta.url));
      if(generation!==this.generation)return;
      await context.resume();
      if(generation!==this.generation)return;
      const source=context.createMediaStreamSource(stream), worklet=new AudioWorkletNode(context,'aga-pcm'), mute=context.createGain();
      mute.gain.value=0;source.connect(worklet).connect(mute).connect(context.destination);
      this.source=source;this.worklet=worklet;this.segmenter=new Segmenter(context.sampleRate);
      stream.getAudioTracks()[0].onended=()=>{if(this.active && generation===this.generation)this.stop('Microphone disconnected');};
      worklet.onprocessorerror=()=>{if(generation===this.generation)this.stop('Audio processor stopped; enable hands-free again');};
      worklet.port.onmessage=event=>this.accept(event.data,generation);
      this.onState('Listening for “Hey Aga”');
    } catch(error) {if(generation===this.generation){this.stop();throw error;}}
  }
  async accept(samples,generation) {
    if(!this.active || generation!==this.generation)return;
    if(this.processing || this.shouldPause()) {this.segmenter.reset();return;}
    const wasActive=this.segmenter.active;
    const audio=this.segmenter.push(samples);
    if(!wasActive && this.segmenter.active)this.capturedContext=this.getContext();
    if(!audio)return;
    this.processing=true;this.onState('Recognizing speech locally…');
    const controller=new AbortController();this.controller=controller;
    try {
      const blob=new Blob([encodeWav(audio,this.context.sampleRate)],{type:'audio/wav'});
      await this.onUtterance(blob,this.capturedContext,controller.signal);
    } catch(error) {if(error.name!=='AbortError' && this.active)this.onError(error.message);}
    finally {
      if(generation===this.generation){this.processing=false;this.segmenter?.reset();if(this.active)this.onState('Listening for “Hey Aga”');}
    }
  }
  stop(message='Hands-free off') {
    this.active=false;this.generation++;this.processing=false;this.controller?.abort();
    this.stream?.getTracks().forEach(track=>track.stop());this.stream=null;
    this.source?.disconnect();this.worklet?.disconnect();
    this.context?.close().catch(()=>{});this.context=null;this.segmenter?.reset();
    this.onState(message);
  }
}
