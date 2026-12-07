class AgaPCM extends AudioWorkletProcessor {
  constructor() {super();this.buffer=new Float32Array(2048);this.position=0;}
  process(inputs) {
    const samples=inputs[0]?.[0];
    if(samples) for(const sample of samples) {
      this.buffer[this.position++]=sample;
      if(this.position===this.buffer.length) {this.port.postMessage(this.buffer,[this.buffer.buffer]);this.buffer=new Float32Array(2048);this.position=0;}
    }
    return true;
  }
}
registerProcessor('aga-pcm',AgaPCM);
