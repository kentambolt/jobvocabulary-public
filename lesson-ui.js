'use strict';

function roundPicker(settings, id) {
  const size = LessonPlan.size(settings.roundSize);
  return `<label class="round-choice">${esc(lessonText('round'))}<select id="${id}">
    ${LessonPlan.sizes.map(n=>`<option value="${n}"${size===n?' selected':''}>${n || esc(lessonText('unlimited'))}</option>`).join('')}
  </select></label>`;
}
function roundFor(s) {
  return LessonPlan.round(state,s,PracticeOptions.modes(s));
}
function courseLabel(s) {
  return StarterPaths.title(s, isList(s) ? libraryTitle(s.pack.slice(5)) :
    isPack(s) ? packOf(s).name[uiLang()] : t(isPics(s) ? 'picsB' : 'topB'), uiLang());
}
function resumeHTML() {
  const s = state.settings;
  if (!s || (isList(s) && !wordLibrary.list(s.pack.slice(5)))) return '';
  const count = countPool(s);
  const round = roundFor(s);
  let progress = '';
  if (round && round.answered) progress = lessonText('summary')+' '+round.answered+'/'+round.limit;
  else if (count && !isList(s) && (!isPack(s) || PACK_ITEMS[s.pack])) {
    const pool = buildPool(s);
    const progressCards = PracticeOptions.modes(s).map(dir=>state.progress[progKey({...s,dir})]?.cards);
    const n = pool.filter(w=>progressCards.some(cards=>isLearned(cards?.[w.id] || {}))).length;
    progress = lessonText('practised',{n,m:pool.length});
  }
  return `<button type="button" class="home-resume" id="homeResume"><span>${esc(lessonText('resume'))}</span><b>${esc(courseLabel(s))}${progress?' · '+esc(progress):''}</b></button>`;
}
function bindResume() {
  const resume = $('homeResume');
  if (!resume) return;
  resume.onclick = () => go('play');
  const s = state.settings;
  if (s && isPack(s) && !PACK_ITEMS[s.pack] && !roundFor(s)?.answered) {
    loadPack(s.pack).then(()=>{
      if (view === 'home' && state.settings === s && resume.isConnected) {
        const fresh = document.createElement('div');
        fresh.innerHTML = resumeHTML();
        resume.querySelector('b').textContent=fresh.querySelector('b').textContent;
      }
    }).catch(()=>{}); // The course remains available for a direct retry.
  }
}
function lastPhraseHTML(c) {
  if (c.pics) return '';
  let word, latest=-1;
  for (const dir of PracticeOptions.modes(c.s)) {
    const cards=state.progress[progKey({...c.s,dir})]?.cards || {};
    for (const item of c.pool) {
      const card=cards[item.id];
      if (!card?.right || !card.ok || (word?.phrase && !item.phrase)) continue;
      if ((!word?.phrase && item.phrase) || card.time>latest) { word=item; latest=card.time; }
    }
  }
  if (!word) return '';
  return `<div class="lesson-phrase"><small>${esc(lessonText('say'))}</small><p lang="${c.s.target}">${esc(lexicalForm(word,c.s.target,false))}</p><span lang="${c.s.base}">${esc(lexicalForm(word,c.s.base,false))}</span></div>`;
}
function roundResult(c,round) {
  return `<p class="round-result">${esc(lessonText('result',{n:round.correct,m:round.answered}))}</p>`;
}
function renderRoundEnd(c,round) {
  $('app').innerHTML = `<section class="practice-complete lesson-end">
    <p class="lesson-label">${esc(courseLabel(c.s))}</p><h1>${esc(lessonText('roundDone'))}</h1>
    ${roundResult(c,round)}${lastPhraseHTML(c)}
    <div class="actions"><button id="nextRound" class="primary">${esc(lessonText('again'))}</button>
    <button id="roundHome" class="secondary">${esc(lessonText('home'))}</button></div></section>`;
  $('nextRound').onclick = () => { delete state.lessonRound; saveState(); renderPlay(); };
  $('roundHome').onclick = () => { delete state.lessonRound; saveState(); go('home'); };
  if (StarterPaths.get(c.s) && practiceProgress(c.s,c.pool).learnedWords===c.pool.length) offerFullCourse(c);
  window.scrollTo(0,0);
}
function lessonFinishHTML(c,wait) {
  const round = roundFor(c.s);
  const done = c.pool.length && practiceProgress(c.s,c.pool).learnedWords === c.pool.length;
  const starter = done && StarterPaths.get(c.s);
  return `<p class="lesson-label">${esc(courseLabel(c.s))}</p>
    <h1>${esc(starter?lessonText('shortDone'):t(wait && !done?'readyTitle':'completeTitle'))}</h1>
    ${round?.answered ? roundResult(c,round) : ''}
    <p>${esc(starter?lessonText('transfer'):t(wait?'readyHint':'completeHint'))}</p>${done?lastPhraseHTML(c):''}`;
}
function skillSummary(c) {
  const modes = PracticeOptions.allowed(c.s);
  const scores = modes.map(dir=>{
    const cards = state.progress[progKey({...c.s,dir})]?.cards || {};
    const n = c.pool.filter(w=>isLearned(cards[w.id] || {})).length;
    return {dir,n};
  });
  const selected = PracticeOptions.modes(c.s);
  const visible = scores.filter(r=>r.n || selected.includes(r.dir));
  const mastered = practiceProgress(c.s,c.pool).learnedWords;
  const difficult = c.pool.filter(w=>selected.some(dir=>{
    const card = state.progress[progKey({...c.s,dir})]?.cards[w.id];
    return card?.wrong && !card.ok;
  }));
  return `<section class="skill-summary"><h2>${esc(lessonText('skills'))}</h2>
    ${visible.map(({dir,n})=>`<div><span>${esc(dirName(dir,c.pics))}</span><b>${n} / ${c.pool.length}</b></div><progress aria-label="${esc(dirName(dir,c.pics))}" value="${n}" max="${c.pool.length||1}"></progress>`).join('')}
    ${selected.length>1 ? `<div><span>${esc(lessonText('allSkills'))}</span><b>${mastered} / ${c.pool.length}</b></div>`:''}
    ${difficult.length?`<details><summary>${esc(lessonText('review'))} · ${difficult.length}</summary><p lang="${c.s.target}">${difficult.map(w=>esc(lexicalForm(w,c.s.target,false))).join(' · ')}</p></details>`:''}</section>`;
}

// Reuse the grouped course list and the native select's change handler.
function enhanceCoursePicker(browsing=false) {
  const select = $('courseSelect');
  if (!select?.options || !select.selectedOptions.length) return;
  const details = document.createElement(browsing ? 'div' : 'details');
  details.className=browsing?'course-disclosure browse-courses':'course-disclosure';
  const summary=document.createElement('summary');
  summary.textContent=select.selectedOptions[0].textContent;
  const input=document.createElement('input');
  input.type='search';input.autocomplete='off';input.placeholder=lessonText('search');
  input.setAttribute('aria-label',input.placeholder);
  const results=document.createElement('div');
  results.className='course-results';
  const plain=value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ø','o').replaceAll('ł','l').replaceAll('æ','ae');
  const controls=[];
  let group, last;
  for (const option of select.options) {
    if (last!==option.parentElement) {
      last=option.parentElement;
      group=document.createElement('details');
      const heading=document.createElement('summary');
      heading.textContent=last.label||lessonText('course');
      group.append(heading);results.append(group);
    }
    const button=document.createElement('button');
    button.type='button';button.textContent=option.textContent;button.dataset.course=option.value;
    if(!browsing)button.setAttribute('aria-pressed',String(option.selected));
    const chooseCourse=play=>{
      if (!browsing && select.value===option.value) {details.open=false;summary.focus();return;}
      select.value=option.value;select.dispatchEvent(new Event('change'));
      if(play && !$('startBtn')?.disabled){$('startBtn')?.click();return;}
      document.querySelector('.course-disclosure > summary')?.focus({preventScroll:true});
    };
    button.onclick=()=>chooseCourse(browsing);
    const row=document.createElement('div');
    row.className='course-option';
    row.append(button);
    if (browsing) {
      const configure=document.createElement('button');
      configure.type='button';configure.className='configure-course';
      configure.title=t('settings')+' · '+option.textContent;
      configure.setAttribute('aria-label',configure.title);
      configure.onclick=()=>chooseCourse(false);
      row.append(configure);
    }
    const pack=packOf({pack:option.value.replace(/-first-steps$/,'')});
    controls.push({group,row,hasStarter:Object.hasOwn(StarterPaths.paths,option.value),text:plain([option.textContent,last.label,pack?.name.da,pack?.name.en,pack?.aliases,pack?.desc[uiLang()],...(pack?.categories.map(c=>c.name[uiLang()]) || [])].join(' '))});
    group.append(row);
  }
  const empty=document.createElement('p');empty.hidden=true;empty.setAttribute('role','status');
  empty.textContent=COURSE_CATALOG.labels[uiLang()].empty;
  function filterCourses(keepOpen=false){
    const tokens=plain(input.value.trim()).split(/\s+/).filter(Boolean);
    const groups=new Set();
    for(const item of controls){
      item.row.hidden=(select.dataset.scope==='short' && !item.hasStarter)
        || !tokens.every(q=>['it','cv'].includes(q)?item.text.split(/\s+/).includes(q):item.text.includes(q));
      if(!item.row.hidden)groups.add(item.group);
    }
    for(const g of results.children){
      g.hidden=!groups.has(g);
      if (!keepOpen || tokens.length) g.open=!g.hidden && (tokens.length>0 || (browsing && g===results.firstElementChild));
    }
    empty.hidden=groups.size!==0;
  }
  input.oninput=()=>filterCourses();
  if(!browsing) {
    details.onkeydown=e=>{if(e.key==='Escape'){details.open=false;summary.focus();e.preventDefault();}};
    details.append(summary);
  } else results.firstElementChild.open=true;
  details.append(input,results,empty);
  select.parentElement.after(details);
  select.parentElement.hidden=true;
  const length=select.closest('.course-picker').querySelector('.course-length');
  if (length && browsing) {
    details.before(length);
    const buttons=length.querySelectorAll('button');
    for(const button of buttons)button.onclick=()=>{
      select.dataset.scope=button.dataset.length;
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      filterCourses(true);
    };
  }
  const label=document.querySelector('label[for="courseSelect"]');
  if(label){label.removeAttribute('for');summary.setAttribute('aria-label',label.textContent+' '+summary.textContent);}
}
