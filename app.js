'use strict';
const recipes=[{g:8,w:65,m:50},{g:9,w:70,m:55},{g:10,w:80,m:60},{g:11,w:85,m:65},{g:12,w:95,m:70},{g:13,w:100,m:80},{g:14,w:110,m:85},{g:15,w:115,m:90}];
const $=id=>document.getElementById(id);
const persistKey='myCafeAuLaitV10';
let saved={};try{saved=JSON.parse(localStorage.getItem(persistKey)||'{}')||{}}catch(e){}
let grams=recipes.some(r=>r.g===saved.grams)?saved.grams:10;
let adjustments=saved.adjustments&&typeof saved.adjustments==='object'?saved.adjustments:{};
const base=()=>recipes.find(r=>r.g===grams);
const milk=()=>Math.max(10,Math.min(250,base().m+(Number(adjustments[grams])||0)));
function save(){try{localStorage.setItem(persistKey,JSON.stringify({grams,adjustments}))}catch(e){}}
function current(){let r=base(),m=milk();return {...r,m,b:r.g*2,y:r.w+m-2*r.g,heat:Math.round((m*.52+5)/5)*5}}
const group=$('weights');
recipes.forEach(r=>{const b=document.createElement('button');b.type='button';b.textContent=`${r.g}g`;b.dataset.grams=String(r.g);b.addEventListener('click',()=>{grams=r.g;save();render()});group.appendChild(b)});
function render(){const r=current();['coffee','water','milk','yield'].forEach((id,i)=>$(id).innerHTML=`${[r.g,r.w,r.m,r.y][i]}<small>${i?'ml':'g'}</small>`);
$('bloom').textContent=r.b;$('from').textContent=r.b;$('to').textContent=r.w;$('milkStep').textContent=r.m;$('milkEdit').textContent=`${r.m} ml`;$('heat').textContent=r.heat;
[...group.children].forEach(b=>{let active=Number(b.dataset.grams)===grams;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active?'true':'false')});}
$('minus').addEventListener('click',()=>adjust(-5));$('plus').addEventListener('click',()=>adjust(5));$('resetMilk').addEventListener('click',()=>{delete adjustments[grams];save();render()});
function adjust(n){let next=milk()+n;if(next<10||next>250)return;adjustments[grams]=next-base().m;save();render()}
let endsAt=0,remaining=40,running=false,interval=null;
function timerDisplay(){let sec=running?Math.max(0,Math.ceil((endsAt-Date.now())/1000)):remaining;$('timer').textContent=`00:${String(sec).padStart(2,'0')}`;if(running&&sec===0){running=false;remaining=0;clearInterval(interval);interval=null;$('startTimer').textContent='もう一度';if(navigator.vibrate)navigator.vibrate([120,80,120]);}}
$('startTimer').addEventListener('click',()=>{if(running){remaining=Math.max(0,Math.ceil((endsAt-Date.now())/1000));running=false;clearInterval(interval);interval=null;$('startTimer').textContent='再開';timerDisplay();return}if(remaining===0)remaining=40;endsAt=Date.now()+remaining*1000;running=true;$('startTimer').textContent='一時停止';timerDisplay();clearInterval(interval);interval=setInterval(timerDisplay,150)});
$('resetTimer').addEventListener('click',()=>{clearInterval(interval);interval=null;remaining=40;running=false;$('startTimer').textContent='スタート';timerDisplay()});document.addEventListener('visibilitychange',timerDisplay);
$('copy').addEventListener('click',async()=>{const r=current();const text=`極上カフェオレ Ver.10\nコーヒー粉 ${r.g}g\n湯温 95℃\n一投目 ${r.b}ml／40秒蒸らし\nその後は細い連続注湯で累計${r.w}ml\n牛乳 ${r.m}ml／600W約${r.heat}秒（60〜65℃を目標）\n仕上がり目安 約${r.y}ml`;try{await navigator.clipboard.writeText(text);$('notice').textContent='レシピをコピーしました'}catch(e){$('notice').textContent='コピーできませんでした。Safariの通常表示でお試しください'}});
render();timerDisplay();if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
