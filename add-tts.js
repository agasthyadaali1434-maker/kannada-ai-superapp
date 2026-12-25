const fs=require('fs');
const file='public/index.html';
let s=fs.readFileSync(file,'utf8');

if(s.includes('function speakText(')){
 console.log('Text to Speech already installed.');
 process.exit(0);
}

const marker='tools.appendChild(copy);';

if(!s.includes(marker)){
 throw new Error('Copy button location not found. No changes made.');
}

s=s.replace(marker,`
   const speak=document.createElement('button');
   speak.textContent='🔊 ಕೇಳಿ';
   speak.onclick=()=>speakText(m.content);
   tools.appendChild(speak);
   tools.appendChild(copy);
`);

const functionCode=`
function speakText(text){
 if(!('speechSynthesis' in window)){
  alert('ಈ Browser ನಲ್ಲಿ Voice Output ಲಭ್ಯವಿಲ್ಲ.');
  return;
 }
 window.speechSynthesis.cancel();

 const utterance=new SpeechSynthesisUtterance(text);
 utterance.lang='kn-IN';
 utterance.rate=0.9;
 utterance.pitch=1;

 const voices=window.speechSynthesis.getVoices();
 const kannada=voices.find(v=>v.lang.toLowerCase().startsWith('kn'));
 if(kannada)utterance.voice=kannada;

 window.speechSynthesis.speak(utterance);
}
`;

s=s.replace('initialize();',functionCode+'\\ninitialize();');

fs.writeFileSync(file,s);
console.log('Kannada AI Voice Reply added!');
