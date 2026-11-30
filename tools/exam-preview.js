import { renderQuiz } from '../js/exam.js';
import { renderBlocks } from '../js/theory.js';

const questions = [
  {
    id: 'exam-ui-demo-01',
    source: 'past',
    sourceLabel: '화면 시범 · 실제 기출문제 아님',
    units: [1],
    prompt: '누산기(AC)를 사용하는 컴퓨터에서 1주소 명령어 ADD X의 동작으로 가장 적절한 것은?',
    options: [
      'AC ← X',
      'M[X] ← AC + M[X]',
      'AC ← AC + M[X]',
      'AC ← M[X] + M[X]'
    ],
    answer: 2,
    explanationBlocks: [
      {type:'heading',text:'명령어의 주소 수란 무엇인가?'},
      {type:'text',text:'주소 수는 명령어에 명시적으로 나타나는 피연산자의 위치 수입니다. 연산에 참여하는 값의 총개수나 CPU에 탑재된 레지스터 개수가 아닙니다.'},
      {type:'table',headers:['형식','명령어 예','특징'],rows:[
        ['0주소','ADD','스택 맨 위의 값을 암묵적으로 이용'],
        ['1주소','ADD X','X만 명시, 나머지 값은 누산기 AC'],
        ['2주소','ADD R1, R2','R1 ← R1 + R2'],
        ['3주소','ADD R1, R2, R3','R1 ← R2 + R3']
      ]},
      {type:'heading',text:'왜 AC ← AC + M[X]인가?'},
      {type:'text',text:'ADD는 덧셈을 지시하는 연산코드, X는 메모리 주소입니다. 1주소 방식에서는 기존 AC 값과 M[X]를 더해 결과를 다시 AC에 저장합니다.'},
      {type:'formula',text:'ADD X  →  AC ← AC + M[X]'},
      {type:'important',text:'0주소=스택 / 1주소=누산기 / 2·3주소=범용 레지스터(전형적 예시)'}
    ],
    optionExplanations: [
      'X는 주소이며, 데이터를 가리킬 때는 보통 M[X]로 표현합니다. ADD의 덧셈도 빠져 있습니다.',
      '연산 결과는 AC에 저장합니다. M[X]에 덮어쓰는 명령은 아닙니다.',
      '정답입니다. 기존 AC 값과 메모리 X번지의 내용을 더한 뒤 AC에 저장합니다.',
      '기존 누산기 AC의 값이 빠졌습니다.'
    ],
    shuffleOptions: false
  },
  {
    id: 'exam-ui-demo-02',
    source: 'past',
    sourceLabel: '화면 시범 · 실제 기출문제 아님',
    units: [1],
    prompt: '주소 필드 A=500, 기억장치 M[500]=818, M[818]=456일 때 간접 주소지정방식으로 AC에 적재되는 값은?',
    blocks: [
      {type:'heading',text:'가상 기억장치 데이터 (시범용 표)'},
      {type:'table',headers:['기억장치 주소','해당 주소에 저장된 값'],rows:[['500','818'],['818','456']]},
      {type:'note',text:'실제 기출문제에는 이 표 대신 원본 PDF의 그림을 그대로 넣습니다.'}
    ],
    options: ['500', '818', '456', '자료만으로는 결정할 수 없다'],
    answer: 2,
    explanationBlocks: [
      {type:'heading',text:'표를 읽는 방법부터'},
      {type:'text',text:'M[500]=818은 500번지라는 주소 안에 숫자 818이 저장돼 있다는 뜻입니다. 간접주소는 이 숫자 818을 다시 주소로 사용합니다. 따라서 818번지에서 값을 한 번 더 읽어야 합니다.'},
      {type:'steps',items:['명령어의 주소 필드 A=500을 확인합니다.','M[500]=818에서 818을 유효주소(EA)로 얻습니다.','실제 데이터를 읽습니다: M[818]=456.','따라서 AC에 적재되는 데이터는 456입니다.']},
      {type:'formula',text:'간접: EA = M[A] = 818\nAC ← M[EA] = M[818] = 456'},
      {type:'heading',text:'다른 주소지정방식과 어떻게 다를까?'},
      {type:'table',headers:['방식','피연산자 찾는 법'],rows:[
        ['즉치','명령어 내부의 숫자 자체가 데이터'],
        ['직접','A를 주소로 사용: M[A]'],
        ['간접','M[A]를 다시 주소로 사용: M[M[A]]'],
        ['레지스터','지정된 레지스터의 값 자체'],
        ['레지스터 간접','레지스터 값을 메모리 주소로 사용'],
        ['인덱스','주소 필드에 인덱스 값을 더해 EA 계산'],
        ['상대','인출 후 PC를 기준으로 변위를 더해 EA 계산']
      ]},
      {type:'important',text:'유효주소(EA)를 묻는 문제인지, AC에 들어갈 실제 데이터(M[EA])를 묻는 문제인지 반드시 구분하세요.'}
    ],
    optionExplanations: [
      '500은 명령어의 주소 필드 A입니다. AC에 적재되는 데이터가 아닙니다.',
      '818은 간접주소에서 계산한 유효주소(EA)입니다. 한 번 더 기억장치를 읽어야 합니다.',
      '정답입니다. M[818]에 저장된 실제 데이터가 456입니다.',
      '필요한 값은 모두 제공되었습니다. 주소를 두 번 따라가면 결정됩니다.'
    ],
    shuffleOptions: false
  }
];

const host = document.getElementById('quiz');
const practice = document.getElementById('practice');
const exam = document.getElementById('exam');

function launch(mode) {
  practice.classList.toggle('active', mode === 'study');
  exam.classList.toggle('active', mode === 'exam');
  practice.setAttribute('aria-pressed', String(mode === 'study'));
  exam.setAttribute('aria-pressed', String(mode === 'exam'));
  renderQuiz(host, questions, {
    mode,
    renderBlocks,
    onExit: () => launch(mode)
  });
}
practice.addEventListener('click', () => launch('study'));
exam.addEventListener('click', () => launch('exam'));
launch('study');
