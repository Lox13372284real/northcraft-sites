(() => {
 const dialog=document.querySelector('#finder');
 const el=id=>document.getElementById(id);
 const topics=['Botox','Dermal fillers','HydraFacial','Laser treatments','Keep it open'];
 const prompts=[
   ['What interests you?',topics,'Topic'],
   ['Where would you like to start?', ['What are my options?','What are the risks and alternatives?','What might recovery look like?','How much time should I allow?'],'First question'],
   ['What time suits you?', ['Weekday morning','Weekday afternoon','No preference'],'Preferred time']
 ];
 const next=el('next'),back=el('back'),answers=el('answers');
 let step=0,picks=[],caller;
 function draw(){
   const done=step===3;
   el('step').textContent=done?'Preview only':'Step 0'+(step+1)+' / 03';
   el('question').textContent=done?'Your consultation notes':prompts[step][0];
   document.querySelectorAll('.track b').forEach((b,i)=>b.classList.toggle('on',i<=step));
   answers.replaceChildren();
   if(done){
     prompts.forEach(([q,options,label],idx)=>{
       const row=document.createElement('div'),key=document.createElement('small');
       key.textContent=label;row.append(key,options[picks[idx]]);answers.append(row);
     });
     const p=document.createElement('p');p.textContent='This is a conversation outline, not a treatment recommendation or a booking.';answers.append(p);
   }else{
     prompts[step][1].forEach((text,idx)=>{
       const b=document.createElement('button');b.textContent=text;
       b.setAttribute('aria-pressed',picks[step]===idx);
       b.onclick=()=>{
         picks[step]=idx;
         for(const option of answers.children) option.setAttribute('aria-pressed',option===b);
         next.disabled=false;
       }; answers.append(b);
     });
   }
   back.hidden=step===0;back.textContent=done?'Start over':'Back';
   next.textContent=done?'Close':step===2?'Review notes':'Continue';
   next.disabled=!done&&picks[step]===undefined;
   dialog.scrollTop=0;
   el('question').focus({preventScroll:true});
 }
 next.onclick=()=>{ if(step===3){dialog.close();return;} step++;draw(); };
 back.onclick=()=>{ if(step===3){step=0;picks=[];}else step--;draw(); };
 document.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>{
   caller=b;picks=b.dataset.start===''?[]:[Number(b.dataset.start)];step=0;
   dialog.showModal();draw();
 });
 dialog.querySelector('.close').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{picks=[];answers.replaceChildren();caller?.focus({preventScroll:true});});
 dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();});
})();