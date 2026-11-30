import {createUnitAudio} from './audio.js';
import {createVocabulary} from './vocabulary.js';
import {createConjugationView} from './conjugation.js';
import {createExerciseView} from './study-extra.js';
import {createTranslationToggle, markTranslation} from './study-controls.js';
/**
 * My Study — French Basic Grammar reader.
 * All content is decrypted by existing readJson; never fetch public slide URLs.
 */
const el = (tag, className = '', text = '') => {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
};
const btn = (label, onClick, className = 'fg-button') => {
  const node = el('button', className, label);
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
};
const section = () => el('section', 'fg-section');

/** Grammar content with the same translation, vocabulary and audio controls as conversation subjects. */
export function renderGrammar(app, subject, unit) {
  let active = '표현 따라읽기';
  let page = 0;
  let zoomed = false;
  let dead = false;
  const slides = Array.isArray(unit.slides) ? unit.slides : [];
  const tabs = ['표현 따라읽기', '어휘목록', '문법 해설', '동사 변형', '연습 문제', '원본 강의록'];
  const root = el('div', 'fg-root');
  const heading = el('div', 'page-heading');
  const back = el('a', 'back-button', '‹');
  back.href = `#/${encodeURIComponent(subject.id)}`;
  back.setAttribute('aria-label', '과목 목록으로');
  heading.append(back, el('h1', '', `${unit.unit}강`));
  const title = el('h2', 'fg-title', unit.title || `${unit.unit}강`);
  const summary = el('p', 'fg-caption', '강의록의 핵심 표현을 듣고 따라 읽으세요. 번역은 기본으로 표시됩니다.');
  const tabBar = el('nav', 'fg-tabs');
  tabBar.setAttribute('aria-label', '강의별 학습 메뉴');
  const content = section();
  const translationToggle = createTranslationToggle(root);
  root.append(heading, title, summary, tabBar, translationToggle, content);
  app.replaceChildren(root);

  const language=unit.language||subject.language||'fr-FR';
  const audio=createUnitAudio({...unit,language},root);
  const voice=(value)=>audio.speakButton(value,'프랑스어 듣기');

  function goSource(pageNumber) {
    const next = Number(pageNumber) - 1;
    if (!Number.isInteger(next) || next < 0 || next >= slides.length) return;
    page = next;
    active = '원본 강의록';
    paint();
    root.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  function pageLink(pageNumber, label = null) {
    return btn(label ?? `${pageNumber}쪽`, () => goSource(pageNumber), 'fg-page-link');
  }
  function paintTabs() {
    tabBar.replaceChildren();
    for (const tab of tabs) {
      const b = btn(tab, () => {
        audio.stopSpeech();
        active = tab;
        paint();
      }, `fg-tab${active === tab ? ' active' : ''}`);
      b.setAttribute('aria-pressed', String(active === tab));
      tabBar.append(b);
    }
  }
  function pageReader() {
    const reader = el('div', 'fg-reader');
    if (!slides.length) {
      reader.append(el('p', 'fg-note', '원본 페이지 데이터가 없습니다.'));
      return reader;
    }
    const searchBox = el('div', 'fg-search');
    const search = el('input', 'fg-search-field');
    search.type = 'search';
    search.placeholder = '원본 강의록의 텍스트 검색';
    search.setAttribute('aria-label', '강의록 내용 검색');
    const hits = el('div', 'fg-search-results');
    search.addEventListener('input', () => {
      hits.replaceChildren();
      const q = search.value.trim().toLocaleLowerCase();
      if (q.length < 2) return;
      const results = slides.filter(s => (s.text || '').toLocaleLowerCase().includes(q)).slice(0, 40);
      hits.append(el('p', 'fg-caption', `검색 결과: ${results.length}${results.length === 40 ? '개 이상' : '개'} 페이지`));
      for (const slide of results) {
        const lines = (slide.text || '').split('\n').filter(Boolean);
        const match = lines.find(line => line.toLocaleLowerCase().includes(q)) || slide.title;
        hits.append(pageLink(slide.page, `${slide.page}쪽 · ${match.slice(0, 85)}`));
      }
    });
    searchBox.append(search, hits);
    reader.append(searchBox);

    const row = el('div', 'fg-page-nav');
    const previous = btn('← 이전', () => { if (page > 0) { page--; paint(); } });
    const next = btn('다음 →', () => { if (page < slides.length - 1) { page++; paint(); } });
    const pageSelect = document.createElement('select');
    pageSelect.className = 'fg-page-select';
    pageSelect.setAttribute('aria-label', '페이지 선택');
    slides.forEach((slide, idx) => {
      const opt = el('option', '', `${slide.page} / ${slides.length}쪽 · ${slide.section || '강의'}`);
      opt.value = String(idx);
      pageSelect.append(opt);
    });
    pageSelect.value = String(page);
    pageSelect.addEventListener('change', () => { page = Number(pageSelect.value); paint(); });
    previous.disabled = page === 0;
    next.disabled = page === slides.length - 1;
    row.append(previous, pageSelect, next);
    const current = slides[page];
    const card = el('article', 'fg-page');
    card.append(el('p', 'fg-kicker', `${current.section || '강의'} · 원본 ${current.page}쪽`));
    if (current.title) card.append(el('h3', 'fg-page-title', current.title));
    const imageWrap = el('div', `fg-slide${zoomed ? ' fg-zoom' : ''}`);
    const img = document.createElement('img');
    img.className = 'fg-slide-image';
    img.alt = `${unit.unit}강 ${current.page}쪽 원본 슬라이드`;
    img.loading = 'eager';
    img.decoding = 'async';
    img.src = current.image;
    imageWrap.append(img);
    const zoom = btn(zoomed ? '원래 크기로' : '확대해서 보기', () => { zoomed = !zoomed; imageWrap.classList.toggle('fg-zoom', zoomed); zoom.textContent = zoomed ? '원래 크기로' : '확대해서 보기'; });
    const sourceText = el('details', 'fg-source-text');
    const toggle = el('summary', '', '원문 텍스트 펼치기 · 복사 가능');
    sourceText.append(toggle, el('pre', '', current.text || '텍스트 추출이 지원되지 않는 페이지입니다. 원본 이미지를 확인하세요.'));
    card.append(imageWrap, zoom, sourceText);
    reader.append(row, card);
    const rowBottom = el('div', 'fg-page-nav');
    const prevBottom = btn('← 이전 페이지', () => { if (page > 0) { page--; paint(); window.scrollTo({ top: 0, behavior: 'instant' }); } });
    const nextBottom = btn('다음 페이지 →', () => { if (page < slides.length - 1) { page++; paint(); window.scrollTo({ top: 0, behavior: 'instant' }); } });
    prevBottom.disabled = page === 0;nextBottom.disabled = page === slides.length - 1;
    rowBottom.append(prevBottom, nextBottom);
    reader.append(rowBottom);
    return reader;
  }
  function grammarGuide() {
    const wrap = section();
    wrap.append(el('p', 'fg-caption', '강의 핵심 문법과 추가 해설을 예문과 함께 학습합니다.'));
    for (const topic of unit.guide || []) {
      const card = el('article', 'fg-card');
      card.append(el('h3', 'fg-card-title', topic.title));
      if (topic.rule) {
        const block = el('div', 'fg-rule');
        block.append(el('span', 'fg-kicker', '강의록 내용 정리'), el('p', '', topic.rule));
        card.append(block);
      }
      if (topic.supplement) {
        const block = el('div', 'fg-explain');
        block.append(el('span', 'fg-kicker', '보충 설명'), el('p', '', topic.supplement));
        card.append(block);
      }
      for (const ex of topic.examples || []) {
        const box = el('div', 'fg-example');
        const head = el('div', 'fg-example-head');head.append(el('p', 'fg-french', ex.fr), voice(ex.fr));
        box.append(head, markTranslation(el('p', 'fg-meaning', ex.ko)));card.append(box);
      }
      wrap.append(card);
    }
    if (!unit.guide?.length) wrap.append(el('p', 'fg-note', '원본 강의록을 확인하세요.'));
    return wrap;
  }
  function conjugations() {
    const names=['je','tu','il/elle/on','nous','vous','ils/elles'];
    const verbs=(unit.conjugations??[]).map(verb=>({...verb,tenses:verb.tenses??[{name:'직설법 현재',forms:(verb.forms??[]).map((form,i)=>({person:i===0&&/^[aàâäeéèêëiîïoôöuùûühyœæ]/i.test(form)?'j’':names[i],form}))}]}));
    return createConjugationView(verbs,audio,{language});
  }
  function vocabulary() {
    const rows=new Map();
    for(const row of [...(unit.vocabularyReading??[]),...(unit.vocabulary??[])]){
      if(typeof row.fr!=='string'||!row.fr.trim())continue;
      const key=row.fr.normalize('NFC').toLocaleLowerCase().trim();
      const existing=rows.get(key);
      if(existing){
        rows.set(key,{...row,...existing,ko:[...new Set([existing.ko,row.ko].filter(Boolean))].join(' / '),partOfSpeech:existing.partOfSpeech||row.partOfSpeech});
      }else rows.set(key,{...row});
    }
    const words=[...rows.values()].map((row,i)=>({
      ...row,id:`grammar-word-${i+1}`,en:row.fr,
      gender:row.gender||(/(?:여성|\bf\b)/i.test(row.partOfSpeech??'')?'f':/(?:남성|\bm\b)/i.test(row.partOfSpeech??'')?'m':undefined),
    }));
    return createVocabulary(words,audio,{language,languageLabel:'프랑스어'});
  }
  /** The ten original "표현 따라읽기" groups are the primary learning view. */
  function readingPractice() {
    const wrap = section();
    const groups = Array.isArray(unit.expressionReading) ? unit.expressionReading : [];
    if (!groups.length) {
      wrap.append(el('p', 'fg-note', '표현 따라읽기 데이터가 없습니다. 학습 데이터 업데이트 스크립트를 실행한 뒤 다시 암호화해 주세요.'));
      return wrap;
    }

    const totalSentences = groups.reduce((total, group) => total + group.lines.length, 0);
    const controls = el('div', 'fg-reading-controls');
    const overview = el('p', 'fg-caption', `표현 ${groups.length}묶음 · 문장 ${totalSentences}개`);
    controls.append(overview);

    const filter = el('input', 'fg-search-field');
    filter.type = 'search';
    filter.placeholder = '프랑스어 문장·한국어 해석 검색';
    filter.setAttribute('aria-label', '표현 따라읽기 문장 검색');
    const results = el('div', 'fg-reading-list');

    function refresh() {
      results.replaceChildren();
      const query = filter.value.trim().toLocaleLowerCase();
      let matched = 0;
      for (const group of groups) {
        const hasMatch = !query || group.lines.some(({fr, ko}) => `${fr} ${ko}`.toLocaleLowerCase().includes(query));
        if (!hasMatch) continue;
        matched++;
        const card = el('article', 'fg-reading-group');
        card.append(el('h3', 'fg-reading-number', `${group.number}번`));
        for (const line of group.lines) {
          const item = el('div', 'fg-reading-line');
          const head = el('div', 'fg-example-head');
          const french = el('p', 'fg-french', line.fr);
          french.lang = 'fr';
          const play = voice(line.fr);
          play.setAttribute('aria-label', `${group.number}번 프랑스어 문장 듣기`);
          head.append(french, play);
          const meaning = el('p', 'fg-meaning fg-reading-translation', line.ko);
          meaning.lang = 'ko';
          markTranslation(meaning);
          item.append(head, meaning);
          card.append(item);
        }
        results.append(card);
      }
      if (!matched) results.append(el('p', 'fg-note', '검색 결과가 없습니다.'));
    }

    filter.addEventListener('input', refresh);
    wrap.append(controls, filter, results);
    refresh();
    return wrap;
  }
  function quiz() {
    const wrap=section();
    wrap.append(el('p','fg-note','강의 내용을 기반으로 제작한 객관식 연습 문제입니다.'),createExerciseView({practice:unit.exercises?.questions??[]},false,{translationControl:false}));
    return wrap;
  }
  function paint() {
    if (dead) return;
    paintTabs();
    const build = active === '표현 따라읽기' ? readingPractice : active === '문법 해설' ? grammarGuide : active === '동사 변형' ? conjugations : active === '어휘목록' ? vocabulary : active === '연습 문제' ? quiz : pageReader;
    content.replaceChildren(build());
    translationToggle.hidden = !content.querySelector('[data-study-translation]');
  }
  paint();
  return () => { dead = true; audio.destroy(); root.replaceChildren(); };
}
