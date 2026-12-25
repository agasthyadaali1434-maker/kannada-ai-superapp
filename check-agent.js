
const KEY='kannadaAIConversations';
let chats=[];
let currentChatId=null;
let sending=false;
let selectedModel=localStorage.getItem('kannadaAIModel')||'openai/gpt-oss-120b';
let selectedTemperature=Number(localStorage.getItem('kannadaAITemperature')||'0.7');

function openSettings(){
 const modal=document.getElementById('settingsModal');
 document.getElementById('modelSelect').value=selectedModel;
 document.getElementById('temperatureSelect').value=selectedTemperature;
 document.getElementById('temperatureValue').textContent=selectedTemperature;
 modal.classList.add('show');
}

function closeSettings(){
 document.getElementById('settingsModal').classList.remove('show');
}

function saveSettings(){
 selectedModel=document.getElementById('modelSelect').value;
 selectedTemperature=Number(document.getElementById('temperatureSelect').value);
 localStorage.setItem('kannadaAIModel',selectedModel);
 localStorage.setItem('kannadaAITemperature',String(selectedTemperature));
 closeSettings();
 alert('AI Settings ಉಳಿಸಲಾಗಿದೆ!');
}

function id(){
 return Date.now().toString(36)+Math.random().toString(36).slice(2);
}

function current(){
 return chats.find(c=>c.id===currentChatId);
}

function save(){
 localStorage.setItem(KEY,JSON.stringify(chats));
}

function initialize(){
 try{
  chats=JSON.parse(localStorage.getItem(KEY)||'[]');
  if(!Array.isArray(chats))chats=[];
 }catch(e){chats=[]}

 if(!chats.length){
  try{
   const old=JSON.parse(localStorage.getItem('kannadaAIHistory')||'[]');
   if(Array.isArray(old)&&old.length){
    chats=[{id:id(),title:'ಹಳೆಯ Chat',messages:old,updated:Date.now()}];
   }
  }catch(e){}
 }
 if(!chats.length){
  chats=[{id:id(),title:'New Chat',messages:[],updated:Date.now()}];
 }
 currentChatId=chats[0].id;
 save();
 renderAll();
}

function renderAll(){
 renderHistory();
 renderChat();
}

function renderHistory(){
 const box=document.getElementById('history');
 const query=document.getElementById('search').value.toLowerCase();
 box.innerHTML='';

 [...chats].sort((a,b)=>b.updated-a.updated)
 .filter(c=>c.title.toLowerCase().includes(query))
 .forEach(c=>{
  const row=document.createElement('div');
  row.className='history-row';

  const open=document.createElement('button');
  open.className='history-open'+(c.id===currentChatId?' active':'');
  open.textContent=c.title;
  open.onclick=()=>openChat(c.id);

  const edit=document.createElement('button');
  edit.className='history-action';
  edit.textContent='✎';
  edit.onclick=()=>renameChat(c.id);

  const del=document.createElement('button');
  del.className='history-action';
  del.textContent='×';
  del.onclick=()=>deleteChat(c.id);

  row.append(open,edit,del);
  box.appendChild(row);
 });
}

function renderChat(){
 const box=document.getElementById('chat');
 box.innerHTML='';
 const c=current();
 if(!c)return;

 if(!c.messages.length){
  const welcome=document.createElement('div');
  welcome.className='welcome';

  const h=document.createElement('h1');
  h.textContent='ನಮಸ್ಕಾರ! 👋';

  const p=document.createElement('p');
  p.textContent='ನಾನು ನಿಮ್ಮ Kannada AI Assistant. ಇಂದು ನಿಮಗೆ ಏನು ಸಹಾಯ ಮಾಡಲಿ?';

  const suggestions=document.createElement('div');
  suggestions.className='suggestions';

  [
   'ಕನ್ನಡದಲ್ಲಿ ಒಂದು ಕಥೆ ಹೇಳಿ',
   'ಹೊಸ ತಂತ್ರಜ್ಞಾನಗಳ ಬಗ್ಗೆ ತಿಳಿಸಿ',
   'ನನ್ನ YouTube ಚಾನೆಲ್‌ಗೆ ಐಡಿಯಾ ಕೊಡಿ',
   'ಒಂದು ವಿಜ್ಞಾನ ವಿಷಯ ವಿವರಿಸಿ'
  ].forEach(value=>{
   const b=document.createElement('button');
   b.className='suggestion';
   b.textContent=value;
   b.onclick=()=>{
    document.getElementById('question').value=value;
    sendMessage();
   };
   suggestions.appendChild(b);
  });

  welcome.append(h,p,suggestions);
  box.appendChild(welcome);
  return;
 }

 c.messages.forEach((m,index)=>{
  const div=document.createElement('div');
  div.className='msg '+(m.role==='user'?'user':'assistant');
  div.textContent=(m.role==='user'?'ನೀವು:\n':'AI:\n')+m.content;

  if(m.role==='assistant'){
   const tools=document.createElement('div');
   tools.className='msg-tools';
   const copy=document.createElement('button');
   copy.textContent='📋 Copy';
   copy.onclick=()=>{
    if(navigator.clipboard){
     navigator.clipboard.writeText(m.content).then(()=>copy.textContent='✓ Copied');
    }else{
     copy.textContent='Copy ಲಭ್ಯವಿಲ್ಲ';
    }
   };
   
   const speak=document.createElement('button');
   speak.textContent='🔊 ಕೇಳಿ';
   speak.onclick=()=>speakText(m.content);
   tools.appendChild(speak);
   tools.appendChild(copy);

   div.appendChild(tools);
  }
  box.appendChild(div);
 });
 box.scrollTop=box.scrollHeight;
}

function newChat(){
 const c={id:id(),title:'New Chat',messages:[],updated:Date.now()};
 chats.unshift(c);
 currentChatId=c.id;
 save();
 renderAll();
 closeMobile();
 document.getElementById('question').focus();
}

function openChat(chatId){
 currentChatId=chatId;
 renderAll();
 closeMobile();
}

function renameChat(chatId){
 const c=chats.find(x=>x.id===chatId);
 if(!c)return;
 const name=prompt('Chat ಹೆಸರು ಬದಲಾಯಿಸಿ:',c.title);
 if(name&&name.trim()){
  c.title=name.trim().slice(0,60);
  c.updated=Date.now();
  save();
  renderHistory();
 }
}

function deleteChat(chatId){
 const c=chats.find(x=>x.id===chatId);
 if(!c)return;
 if(!confirm('ಈ Chat ಅಳಿಸಬೇಕೇ?'))return;

 chats=chats.filter(x=>x.id!==chatId);
 if(!chats.length){
  chats=[{id:id(),title:'New Chat',messages:[],updated:Date.now()}];
 }
 if(currentChatId===chatId)currentChatId=chats[0].id;
 save();
 renderAll();
}

async function sendMessage(){
 const input=document.getElementById('question');
 const button=document.getElementById('send');
 const value=input.value.trim();

 if(!value||sending)return;
 const c=current();
 if(!c)return;

 sending=true;
 button.disabled=true;

 c.messages.push({role:'user',content:value});
 if(c.title==='New Chat'){
  c.title=value.slice(0,35)+(value.length>35?'…':'');
 }
 c.updated=Date.now();
 save();
 input.value='';
 renderAll();

 const box=document.getElementById('chat');
 const typing=document.createElement('div');
 typing.className='msg assistant';
 typing.textContent='AI ಯೋಚಿಸುತ್ತಿದೆ...';
 box.appendChild(typing);
 box.scrollTop=box.scrollHeight;

 try{
  const response=await fetch('/api/chat/completions',{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({
    messages:[
     {role:'system',content:'ನೀವು ಸ್ನೇಹಪರ ಕನ್ನಡ AI ಸಹಾಯಕರು. ಬಳಕೆದಾರರು ಯಾವ ಭಾಷೆಯಲ್ಲಿ ಕೇಳುತ್ತಾರೋ ಅದೇ ಭಾಷೆಯಲ್ಲಿ ಉತ್ತರಿಸಿ.'},
     ...c.messages
    ],
    model:selectedModel,
    temperature:selectedTemperature
   })
  });

  const data=await response.json();
  if(!response.ok){
   throw new Error(data.error?.message||data.error||'AI ಸಂಪರ್ಕ ವಿಫಲವಾಗಿದೆ');
  }

  const answer=data.choices?.[0]?.message?.content||'ಉತ್ತರ ಲಭ್ಯವಿಲ್ಲ.';
  c.messages.push({role:'assistant',content:answer});

 }catch(error){
  c.messages.push({role:'assistant',content:'ಸಂಪರ್ಕ ದೋಷ: '+error.message});
 }

 c.updated=Date.now();
 save();
 sending=false;
 button.disabled=false;
 renderAll();
 input.focus();
}

function toggleSidebar(){
 document.getElementById('sidebar').classList.toggle('open');
 document.getElementById('overlay').classList.toggle('show');
}

function closeMobile(){
 if(innerWidth<=700){
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('overlay').classList.remove('show');
 }
}

function openAgent(){
 document.getElementById('agentModal').classList.add('show');
 closeMobile();
}

function closeAgent(){
 document.getElementById('agentModal').classList.remove('show');
}

async function generateAgentVideo(){
 const topic=document.getElementById('agentTopic').value.trim();
 const category=document.getElementById('agentCategory').value;
 const output=document.getElementById('agentOutput');
 if(!topic){
  alert('ಮೊದಲು ವಿಡಿಯೋ ವಿಷಯ ಬರೆಯಿರಿ.');
  return;
 }

 output.textContent='🎬 ನಿಮ್ಮ YEN GOTTHA? ವಿಡಿಯೋ ತಯಾರಾಗುತ್ತಿದೆ...';
 const prompt=`ನೀವು YEN GOTTHA? ಕನ್ನಡ YouTube ಚಾನೆಲ್‌ನ ವಿಡಿಯೋ ನಿರ್ಮಾಪಕರು.
ವಿಭಾಗ: ${category}
ವಿಷಯ: ${topic}

ಸುಮಾರು 2.5 ನಿಮಿಷಗಳ ಕನ್ನಡ ವಿಡಿಯೋ ಪ್ಯಾಕ್ ರಚಿಸಿ.
ಈ ಕ್ರಮದಲ್ಲಿ ಕೊಡಿ:
1. ಆಕರ್ಷಕ Hook
2. ಕನ್ನಡ Voice-over Script (ಸುಮಾರು 280-320 ಪದಗಳು)
3. Scene-by-scene visual ideas
4. Background music ಮತ್ತು sound effects ಸಲಹೆ
5. YouTube Title
6. Description ಮತ್ತು hashtags
7. Thumbnail text ಮತ್ತು image prompt

ಸರಳ, ಸಹಜ ಕನ್ನಡ ಬಳಸಿ.
ವೈಜ್ಞಾನಿಕ ಮತ್ತು ಐತಿಹಾಸಿಕ ಸಂಗತಿಗಳನ್ನು ನಿಖರವಾಗಿ ಪರಿಶೀಲಿಸಿ.
1. ಖಚಿತವಿಲ್ಲದ ಅಂಕಿಅಂಶಗಳನ್ನು ಸತ್ಯವೆಂದು ಹೇಳಬೇಡಿ.
2. ಪ್ರತಿಯೊಂದು ಪ್ರಮುಖ ಮಾಹಿತಿಗೂ ವಿಶ್ವಾಸಾರ್ಹ ಮೂಲದ ಹೆಸರು ಮತ್ತು ಸಾಧ್ಯವಾದರೆ URL ಕೊಡಿ.
3. ಮೂಲವನ್ನು ಖಚಿತಪಡಿಸಲು ಸಾಧ್ಯವಾಗದಿದ್ದರೆ 'ಪರಿಶೀಲನೆ ಅಗತ್ಯ' ಎಂದು ಗುರುತಿಸಿ.
4. ತಪ್ಪು ಮಾಹಿತಿ, ಕಲ್ಪಿತ ಅಧ್ಯಯನಗಳು ಮತ್ತು ನಕಲಿ ಉಲ್ಲೇಖಗಳನ್ನು ನೀಡಬೇಡಿ.
5. Voice-over ಅವಧಿ ನಿಖರವಾಗಿ 2 ನಿಮಿಷ 30 ಸೆಕೆಂಡ್ ಗುರಿಯಾಗಿರಲಿ.
6. Script, Scene timing ಮತ್ತು ಒಟ್ಟು ಅವಧಿ ಪರಸ್ಪರ ಹೊಂದಿಕೆಯಾಗಿರಲಿ.
7. ಕೊನೆಯಲ್ಲಿ 'Fact Check & Sources' ವಿಭಾಗ ಕಡ್ಡಾಯವಾಗಿ ಕೊಡಿ.
8. ವಿಡಿಯೋ ಸ್ವಯಂಚಾಲಿತವಾಗಿ publish ಮಾಡಬೇಡಿ. ಬಳಕೆದಾರರ ಅನುಮತಿ ಕಡ್ಡಾಯ.`;

 try{
  const response=await fetch('/api/chat/completions',{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({
    messages:[{role:'user',content:prompt}],
    model:selectedModel,
    temperature:selectedTemperature
   })
  });
  const data=await response.json();
  if(!response.ok) throw new Error(data.error?.message||data.error||'AI ಸಂಪರ್ಕ ವಿಫಲವಾಗಿದೆ');
  const answer=data.choices?.[0]?.message?.content;
  if(!answer) throw new Error('AI ಉತ್ತರ ಸಿಗಲಿಲ್ಲ');
  output.textContent=answer;
 }catch(error){
  output.textContent='ತೊಂದರೆ: '+error.message;
 }
}

function openTool(name){
 if(name==='YEN GOTTHA? Agent'){
  openAgent();
 }else if(name==='Document AI'){
  alert('Document AI ಮುಂದಿನ ಹಂತದಲ್ಲಿ ಸಿದ್ಧವಾಗಲಿದೆ.');
 }else{
  openSettings();
 }
}

document.getElementById('question').addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!e.shiftKey){
  e.preventDefault();
  sendMessage();
 }
});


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

initialize();
