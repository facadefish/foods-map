import { content, h, appUrl, foodHref, foodCutout, getFood, summaryFor } from './content.js';
import { CULTURES } from './culture-data.js';
import { ATLAS_FOODS, atlasImage } from './atlas-selection.js';
import { TASTE_QUESTIONS } from './taste-questions.js';

export function tastingData(food) {
 const entry=content.culture.items[food.id], long=CULTURES[food.id];
 if(entry) return {scope:entry.scope,deck:entry.deck,sections:entry.sections.map(s=>({...s,sources:s.sourceIds.map(id=>content.culture.sources[id])})),steps:entry.steps.map(s=>s.title),sources:[...new Set(entry.sections.flatMap(s=>s.sourceIds))].map(id=>content.culture.sources[id])};
 if(long) {const sources=long.sources.map(([title,publisher,url])=>({title,publisher,url}));return {scope:long.place,deck:long.deck,sections:[['循味溯源',long.history[0]],['当代手艺',long.evolution[0]]].map(([kind,text])=>({kind,text:text.replace(/\[\d+\]/g,''),sources:[...text.matchAll(/\[(\d+)\]/g)].map(m=>sources[Number(m[1])-1])})),steps:long.steps.map(s=>s[0]),sources};}
 return {scope:food.origin.province,deck:'一方风土，待你慢慢认识。',sections:[{kind:'资料待核',text:'这一味已收进地域名录，历史与工艺资料仍待逐条核对。先沿着同一方水土，看看其他有据可循的滋味。'}],steps:[],sources:[]};
}
export const tastingShell=()=>`<aside class="tasting-panel" aria-label="首屏风味与文化" id="tasting-panel"></aside><div class="atlas-taste-rail" aria-label="精选十二味">${ATLAS_FOODS.map((id,i)=>`<button type="button" data-taste="${id}"><small>${String(i+1).padStart(2,'0')}</small>${h(getFood(id).origin.province)}</button>`).join('')}<span data-tasted>已识 0 / 12 味</span></div>`;

export function mountTasting(root,{signal,focus,reset}) {
 const panel=root.querySelector('#tasting-panel');
 panel.addEventListener('error',event=>{if(event.target.tagName==='IMG'){event.target.hidden=true;const art=event.target.closest('.tasting-art');if(art){art.dataset.noImage='';art.insertAdjacentHTML('afterbegin',`<span class="tasting-placeholder">${h(selected.name)}</span>`);}}},{signal,capture:true});
 let selected=getFood('food-022'), tab='history', phase=-1, opened=false, opener=null, sound=false, audioContext=null, utterance=null, flight=null;
 const visited=new Set(), earned=new Set();
 const answers=new Map();
 function quiet(){window.speechSynthesis?.cancel();utterance=null;root.querySelectorAll('[data-taste-read]').forEach(b=>{b.textContent='听这一段';});}
 function tone(index=0){
   if(!sound||document.hidden)return;
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   audioContext ||= new Audio(); audioContext.resume().catch(()=>{});
   const oscillator=audioContext.createOscillator(),gain=audioContext.createGain();
   oscillator.type='sine';oscillator.frequency.value=[392,440,523.25,587.33][index%4];
   gain.gain.setValueAtTime(0,audioContext.currentTime);gain.gain.linearRampToValueAtTime(.035,audioContext.currentTime+.015);gain.gain.exponentialRampToValueAtTime(.0001,audioContext.currentTime+.65);
   oscillator.connect(gain).connect(audioContext.destination);oscillator.start();oscillator.stop(audioContext.currentTime+.7);
 }
 function render(){
   const data=tastingData(selected),image=ATLAS_FOODS.includes(selected.id)?atlasImage(selected.id):foodCutout(selected), section=data.sections[(tab==='craft'||tab==='play')?1:0]||data.sections[0];
   const same=content.foods.filter(f=>f.origin.province===selected.origin.province), quiz=data.sources.length?TASTE_QUESTIONS[selected.id]:null;
   const choice=answers.get(selected.id);
   const game=quiz?`<div class="taste-game"><p>${h(quiz.prompt)}</p><div>${quiz.options.map((text,i)=>`<button type="button" data-taste-answer="${i}" aria-pressed="${choice===i}" ${earned.has(selected.id)?'disabled':''}><span>${['甲','乙','丙'][i]}</span>${h(text)}</button>`).join('')}</div>${choice!==undefined?`<p class="taste-feedback" role="status">${earned.has(selected.id)?`<strong>识味印 · ${h(selected.origin.province)}</strong>${h(quiz.note)}`:'再看一眼手艺里的线索，试试另一项。'}</p>`:'<small>从刚才的手艺中，认出这一味。</small>'}</div>`:'';
   panel.dataset.foodId=selected.id;panel.dataset.phase=phase;panel.dataset.tab=tab;
   panel.innerHTML=`<div class="tasting-heading"><p>${opened?'此刻相逢':'今日尝鲜'} / ${h(data.scope)}</p>${opened?'<button type="button" data-taste-close aria-label="收起风味，回望山河">×</button>':''}</div><h2>${h(selected.name)}<span>味</span></h2><div class="tasting-art" ${image?'':'data-no-image'}>${image?`<img src="${image}" alt="${h(selected.name)}艺术呈现，非历史复原">`:`<span class="tasting-placeholder">${h(selected.name)}</span>`}<div class="taste-steam" aria-hidden="true"><i></i><i></i><i></i></div><span class="taste-phase" aria-live="polite">${phase<0?'点一味 · 开一席':`0${phase+1} / ${h(data.steps[phase])}`}</span></div><p class="tasting-deck">${h(data.deck)}</p><nav class="tasting-tabs" aria-label="风味阅读"><button type="button" data-taste-tab="history" aria-pressed="${tab==='history'}">来历</button><button type="button" data-taste-tab="craft" aria-pressed="${tab==='craft'}" ${data.sections.length<2?'disabled':''}>手艺</button><button type="button" data-taste-tab="region" aria-pressed="${tab==='region'}">此地 ${same.length} 味</button></nav><div class="tasting-copy" aria-live="polite">${tab==='region'?`<div class="tasting-regional">${same.map(f=>{const src=ATLAS_FOODS.includes(f.id)?atlasImage(f.id):foodCutout(f);return `<button class="region-food-card" type="button" data-taste="${f.id}" data-region-food-id="${f.id}" aria-pressed="${selected.id===f.id}">${src?`<img src="${src}" alt="" loading="lazy">`:'<span class="region-food-seal" aria-hidden="true">味</span>'}<span><strong>${h(f.name)}</strong><small>${h(summaryFor(f))}</small></span><em aria-hidden="true">↗</em></button>`;}).join('')}</div>`:`<small>${h(section.kind)}</small><p>${h(opened?section.text:section.text.split('。').slice(0,2).join('。')+'。')}</p>${tab==='craft'&&data.steps.length?`<div class="taste-steps" aria-label="触碰工序">${data.steps.map((name,i)=>`<button type="button" data-taste-step="${i}" aria-pressed="${i===phase}"><span>0${i+1}</span>${h(name)}</button>`).join('')}</div>`:''}`}</div><div class="tasting-actions"><a data-route href="${foodHref(selected)}">细读这一味 ↗</a><button type="button" data-taste-read ${!('speechSynthesis' in window)?'disabled':''}>听这一段</button><button type="button" data-taste-sound aria-pressed="${sound}" title="合成触碰音，不是现场录音">${sound?'触碰音开':'触碰音关'}</button></div>${(section.sources||data.sources).length?`<div class="tasting-source">${(section.sources||data.sources).map(source=>`<a href="${h(source.url)}" target="_blank" rel="noopener">出处 · ${h(source.title)} ↗</a>`).join(' ')}</div>`:''}`;
   root.querySelectorAll('[data-featured-id]').forEach(b=>b.classList.toggle('is-tasted',visited.has(b.dataset.featuredId)));
   root.querySelectorAll('.atlas-taste-rail [data-taste]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.taste===selected.id)));
   panel.querySelector('.tasting-tabs').insertAdjacentHTML('beforeend',quiz?`<button type="button" data-taste-tab="play" aria-pressed="${tab==='play'}">玩一味</button>`:'');
   if(tab==='play')panel.querySelector('.tasting-copy').innerHTML=game;
   root.querySelector('[data-tasted]').textContent=`已遇 ${visited.size} · 识味印 ${earned.size} / 12`;
   root.querySelectorAll('[data-featured-id]').forEach(b=>b.classList.toggle('has-seal',earned.has(b.dataset.featuredId)));
 }
 function select(food,button,options={}){
   flight?.remove();flight=null;
   const from=button?.querySelector('img')?.getBoundingClientRect();
   quiet();selected=food;phase=-1;tab=options.tab||'history';opened=true;opener=button||opener;
   if(ATLAS_FOODS.includes(food.id))visited.add(food.id);
   root.classList.add('is-tasting');render();focus(food);tone(visited.size);
   panel.setAttribute('tabindex','-1');panel.focus({preventScroll:true});
   const target=panel.querySelector('.tasting-art img');
   if(from&&target&&innerWidth>700&&root.dataset.still!=='true'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     const to=target.getBoundingClientRect(),img=target.cloneNode();flight=img;
     Object.assign(img.style,{position:'fixed',left:`${to.left}px`,top:`${to.top}px`,width:`${to.width}px`,height:`${to.height}px`,objectFit:'contain',pointerEvents:'none',zIndex:'100',transformOrigin:'top left'});
     document.body.append(img);target.style.opacity='0';
     const animation=img.animate([{transform:`translate(${from.left-to.left}px,${from.top-to.top}px) scale(${from.width/to.width},${from.height/to.height})`,filter:'drop-shadow(0 5px 4px #173f3a66)'},{transform:'translate(0,0) scale(1)',filter:'drop-shadow(0 18px 12px #173f3a33)'}],{duration:800,easing:'cubic-bezier(.2,.8,.2,1)'});
     animation.finished.then(()=>{img.remove();target.style.opacity='';if(flight===img)flight=null;}).catch(()=>img.remove());
   }
   if(innerWidth<=700&&!options.keepMap)panel.scrollIntoView({behavior:root.dataset.still==='true'?'instant':'smooth',block:'start'});
 }
 function close(){quiet();opened=false;root.classList.remove('is-tasting');selected=getFood('food-022');phase=-1;tab='history';render();reset();opener?.focus({preventScroll:true});}
 root.addEventListener('click',event=>{
   const taste=event.target.closest('[data-taste]');if(taste){select(getFood(taste.dataset.taste),taste);return;}
   if(event.target.closest('[data-taste-close]')){close();return;}
   const button=event.target.closest('[data-taste-tab]');if(button){quiet();tab=button.dataset.tasteTab;phase=-1;render();panel.querySelector(`[data-taste-tab="${tab}"]`).focus({preventScroll:true});return;}
   const answer=event.target.closest('[data-taste-answer]');if(answer){const choice=Number(answer.dataset.tasteAnswer),quiz=TASTE_QUESTIONS[selected.id];answers.set(selected.id,choice);if(choice===quiz.answer){earned.add(selected.id);tone(2);}render();panel.querySelector('.taste-feedback')?.setAttribute('tabindex','-1');panel.querySelector('.taste-feedback')?.focus({preventScroll:true});return;}
   const step=event.target.closest('[data-taste-step]');if(step){phase=Number(step.dataset.tasteStep);panel.dataset.phase=phase;panel.querySelector('.taste-phase').textContent=`0${phase+1} / ${tastingData(selected).steps[phase]}`;panel.querySelectorAll('[data-taste-step]').forEach(b=>b.setAttribute('aria-pressed',String(b===step)));tone(phase);return;}
   if(event.target.closest('[data-taste-sound]')){sound=!sound;event.target.closest('button').setAttribute('aria-pressed',String(sound));event.target.closest('button').textContent=sound?'触碰音开':'触碰音关';if(sound)tone();else{quiet();audioContext?.suspend().catch(()=>{});}return;}
   const read=event.target.closest('[data-taste-read]');if(read){
     if(!window.speechSynthesis){read.textContent='设备暂无语音功能';read.disabled=true;return;}
     if(utterance){quiet();return;}
     const voices=window.speechSynthesis.getVoices(),voice=voices.find(v=>/^zh/i.test(v.lang));
     if(!voice){read.textContent='设备暂无中文语音';return;}
     const data=tastingData(selected),section=data.sections[(tab==='craft'||tab==='play')?1:0]||data.sections[0];
     utterance=new SpeechSynthesisUtterance(read.closest('.atlas-first-note')?'慢着火，少着水。出自传苏轼作的猪肉颂。':`${selected.name}。${section.kind}。${section.text}`);utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=.88;
     utterance.onend=()=>{utterance=null;read.textContent='听这一段';};utterance.onerror=()=>{utterance=null;read.textContent='语音暂不可用';};
     read.textContent='停止朗读';window.speechSynthesis.speak(utterance);
   }
 },{signal});
 root.addEventListener('pointermove',event=>{const art=event.target.closest('.tasting-art');if(!art||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const rect=art.getBoundingClientRect();art.style.setProperty('--tilt',`${((event.clientX-rect.left)/rect.width-.5)*12}deg`);},{signal});
 root.addEventListener('keydown',event=>{if(event.key==='Escape'&&opened)close();},{signal});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){quiet();audioContext?.suspend().catch(()=>{});}},{signal});
 signal.addEventListener('abort',()=>{flight?.remove();quiet();audioContext?.close().catch(()=>{});},{once:true});
 render();window.speechSynthesis?.getVoices();
 return {select,close};
}
