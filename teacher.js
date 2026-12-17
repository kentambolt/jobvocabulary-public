'use strict';
// A static, local authoring tool. No classroom, student or device identifiers.
(() => {
  const get = id=>document.getElementById(id);
  const form=get('teacherForm'), canvas=get('lessonCode'), link=get('lessonLink');
  const lang=document.documentElement.lang;
  const pack=()=>PACK_INDEX.find(p=>p.id===get('teacherCourse').value);
  let generation=0;
  function draw(url) {
    const qr=qrcode(0,'M');
    qr.addData(url,'Byte');
    qr.make();
    const modules=qr.getModuleCount(), unit=8;
    canvas.width=canvas.height=(modules+8)*unit;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#102e23';
    for(let row=0;row<modules;row++)for(let col=0;col<modules;col++){
      if(qr.isDark(row,col))ctx.fillRect((col+4)*unit,(row+4)*unit,unit,unit);
    }
    get('downloadQR').href=canvas.toDataURL('image/png');
    get('downloadQR').download='jobvocabulary-'+pack().id+'.png';
  }
  function update() {
    generation++;
    const p=pack();
    const starter=get('teacherStarter').checked;
    for (const control of form.querySelectorAll('[data-custom-lesson]')) control.hidden=starter;
    if(starter)get('teacherTopicMenu').open=false;
    const cats=[...form.querySelectorAll('[name=topic]:checked')].map(e=>e.value);
    const chosen=Number(get('teacherLevel').value);
    const min=LessonPlan.available(p,cats.length===p.categories.length?null:cats,1);
    const level=chosen ? Math.max(min,chosen) : min;
    for(const opt of get('teacherLevel').options)opt.disabled=+opt.value>0 && +opt.value<min;
    if(chosen && chosen<min)get('teacherLevel').value=String(min);
    const size=LessonPlan.size(get('teacherRound').value);
    const url=LessonPlan.link(p,get('teacherTarget').value,cats,chosen?level:null,size,starter);
    get('shareStatus').textContent='';
    get('teacherHint').hidden=!!url;
    get('teacherResult').hidden=!url;
    get('topicChoice').textContent=cats.length===p.categories.length ? form.dataset.all :
      cats.length===1 ? p.categories.find(c=>c.key===cats[0]).name[lang] :
      form.dataset.topics+' · '+cats.length+'/'+p.categories.length;
    link.value=url;
    if (!url) {get('tryLesson').removeAttribute('href');get('downloadQR').removeAttribute('href');return;}
    get('tryLesson').href=url;
    get('lessonName').textContent=p.name[lang];
    get('lessonScope').hidden=starter;
    if (starter) {
      get('lessonTopics').textContent=get('teacherStarter').labels[0].textContent;
      get('lessonMeta').textContent=get('teacherTarget').selectedOptions[0].textContent;
      draw(url);
      return;
    }
    get('lessonScope').textContent=LessonCopy.text(lang,'scope',{n:LessonPlan.count(p,cats,level),m:LessonPlan.count(p,cats,3)});
    get('lessonMeta').textContent=[get('teacherTarget').selectedOptions[0].textContent,get('teacherLevel').options[level].textContent,
      size ? LessonCopy.text(lang,'round')+' · '+size : LessonCopy.text(lang,'unlimited')].join(' · ');
    const topicNames=p.categories.filter(c=>cats.includes(c.key)).map(c=>c.name[lang]);
    get('lessonTopics').textContent=topicNames.length===p.categories.length?form.dataset.all:topicNames.join(' · ');
    draw(url);
  }
  function renderTopics() {
    const p=pack(), box=get('teacherTopics');
    box.replaceChildren();
    for(const topic of p.categories) {
      const row=document.createElement('label'), input=document.createElement('input');
      input.type='checkbox';input.name='topic';input.value=topic.key;input.checked=true;
      const title=document.createElement('span');title.textContent=topic.name[lang];
      row.append(input,title);box.append(row);
    }
    get('teacherTopicMenu').open=false;
    get('teacherLevel').value='0';
  }
  form.addEventListener('change',e=>{
    if(e.target.id==='teacherCourse')renderTopics();
    update();
  });
  form.onsubmit=e=>e.preventDefault();
  for(const preset of form.querySelectorAll('[data-preset]'))preset.onclick=()=>{
    get('teacherStarter').checked=false;
    get('teacherCourse').value=preset.dataset.preset;
    renderTopics();
    for (const option of form.querySelectorAll('[name=topic]')) option.checked=option.value===preset.dataset.topic;
    get('teacherRound').value='10';
    update();
    get('teacherResult').scrollIntoView({block:'nearest'});
  };
  for(const [id,checked] of [['teacherAll',true],['teacherNone',false]])get(id).onclick=()=>{
    for(const input of form.querySelectorAll('[name=topic]'))input.checked=checked;
    update();
  };
  get('teacherDone').onclick=()=>{get('teacherTopicMenu').open=false;get('topicChoice').focus();};
  get('teacherTopicMenu').onkeydown=e=>{if(e.key==='Escape')get('teacherDone').click();};
  get('copyLesson').onclick=async()=>{
    const version=generation;
    try {
      await navigator.clipboard.writeText(link.value);
      if(version===generation)get('shareStatus').textContent=form.dataset.copied;
    } catch {
      if(version!==generation)return;
      link.focus();link.select();link.setSelectionRange(0,link.value.length);
      get('shareStatus').textContent=form.dataset.manual;
    }
  };
  get('printLesson').onclick=()=>window.print();
  renderTopics();
  update();
})();
