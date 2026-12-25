const fs = require('fs');
const file = 'public/index.html';
let s = fs.readFileSync(file, 'utf8');

if (s.includes('id="micBtn"')) {
  console.log('Voice button already exists.');
  process.exit(0);
}

const button = '<button id="micBtn" type="button" style="background:#35445c;border-radius:12px;padding:12px 15px">🎤</button>';

if (!s.includes('<button id="send"')) {
  throw new Error('Send button not found. No changes made.');
}

s = s.replace('<button id="send"', button + '\n   <button id="send"');

const code = `
function startVoice(){
 const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
 if(!SR){
  alert('Voice Recognition ಬೆಂಬಲಿಸುವ Chrome ಬಳಸಿ.');
  return;
 }
 const mic=document.getElementById('micBtn');
 const input=document.getElementById('question');
 const rec=new SR();
 rec.lang='kn-IN';
 rec.continuous=false;
 rec.interimResults=true;

 rec.onstart=()=>{
  mic.textContent='🔴';
 };
 rec.onresult=e=>{
  let text='';
  for(let i=0;i<e.results.length;i++){
   text+=e.results[i][0].transcript;
  }
  input.value=text;
 };
 rec.onerror=e=>{
  alert('Voice Error: '+e.error);
 };
 rec.onend=()=>{
  mic.textContent='🎤';
 };
 rec.start();
}
document.getElementById('micBtn').addEventListener('click',startVoice);
`;

if (!s.includes('initialize();')) {
  throw new Error('Initialize function not found. No changes made.');
}

s = s.replace('initialize();', code + '\ninitialize();');
fs.writeFileSync(file, s);
console.log('Kannada Voice Input added successfully!');
