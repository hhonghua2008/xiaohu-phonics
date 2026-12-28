const fs=require('fs'),m=require('./package');m.loadConfig(require('./package/src/mespeak_config.json'));m.loadVoice(require('./package/voices/en/en.json'));
const sounds={a:'a',o:'0',i:'I',m:'mmm',s:'s:',f:'f:'};
for(const [id,str] of Object.entries({...Object.fromEntries(Object.entries(sounds).map(([k,v])=>[k,'[['+v+']]'])),cat:'cat',dog:'dog',pig:'pig',map:'map',sun:'sun',fin:'fin',praise:'Well done!',again:'Listen again.',write:'Can you write it?',hello:'Hello! Let’s play!'})){
 const data=Buffer.from(m.speak(str,{rawdata:'array',speed:id.length===1?85:128,pitch:56,amplitude:100}));fs.writeFileSync('clips/'+id+'.wav',data);
}
