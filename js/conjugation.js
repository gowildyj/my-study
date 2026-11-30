const el = (tag, cls = '', text = '') => Object.assign(document.createElement(tag), {className: cls, textContent: text});
const langText = (tag, cls, text, lang) => Object.assign(el(tag, cls, text), {lang});
function button(text, cls, action) {
  const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', action); return b;
}

export function createConjugationView(verbs, audio, {language = 'fr-FR'} = {}) {
  const root=el('section','extra-stack'); let hidden=false; const formButtons=[];
  const toggle=button('변형 가리기','vocabulary-control',()=>{hidden=!hidden;toggle.textContent=hidden?'전체 보기':'변형 가리기';toggle.setAttribute('aria-pressed',String(hidden));formButtons.forEach(({b,update})=>{b.dataset.revealed='false';update();});});
  toggle.setAttribute('aria-pressed','false'); root.append(toggle);
  for(const verb of verbs??[]) {
    const card=el('article','extra-card'), header=el('div','extra-verb-head');
    header.append(langText('h3','extra-verb-title',verb.verb,language),audio.speakButton(verb.verb,'동사원형 듣기'));
    card.append(header,el('p','extra-meaning',[verb.ko,verb.group?`${verb.group}군 동사`:'',verb.participle?`과거분사: ${verb.participle}`:''].filter(Boolean).join(' · ')));
    for(const tense of verb.tenses??[]) {
      card.append(el('h4','conjugation-tense',tense.name)); const grid=el('div','conjugation-grid'), forms=tense.forms??[];
      if(forms.length===6)grid.classList.add('conjugation-grid-six');
      for(const form of forms) {
        const cell=el('div','conjugation-cell');cell.append(langText('span','muted',form.person,language));
        const person=form.person.split('/')[0];
        const spoken=`${person.endsWith('’')?person:person+' '}${form.form}`;
        const line=el('div','conjugation-line');
        const b=button('','conjugation-form',()=>{if(hidden){b.dataset.revealed=String(b.dataset.revealed!=='true');update();}else audio.speak(spoken);});
        b.lang=language;b.dataset.revealed='false';
        const speak=audio.speakButton(spoken,'동사 변형 듣기');
        function update(){const masked=hidden&&b.dataset.revealed!=='true';b.textContent=masked?'••••••':form.form;b.classList.toggle('masked',masked);b.setAttribute('aria-label',masked?`${form.person} 변형 보기`:`${form.person} ${form.form}`);speak.hidden=masked;}
        formButtons.push({b,update});update();line.append(b,speak);cell.append(line);grid.append(cell);
      }
      card.append(grid);if(tense.note)card.append(el('p','extra-notes',tense.note));
    }
    root.append(card);
  }
  if(!verbs?.length)root.append(el('p','empty-state','등록된 동사 변화표가 없습니다.'));
  return root;
}
