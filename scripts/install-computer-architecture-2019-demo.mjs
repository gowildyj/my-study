/** 2019학년도 2학기 컴퓨터구조 기출 1~9번: 안전한 로컬 설치. 기존 자료/과목/기출 유지. */
import { readFile, writeFile, mkdir, copyFile, rename } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const seed = {
  "questions": [
    {
      "id": "ca-2019-2-pilot-01",
      "prompt": "다음 중 컴퓨터 명령어를 구성하는 연산코드 필드(OP code field)에 대한 설명으로 가장 적절한 것은?",
      "options": [
        "기억장치 주소 혹은 처리장치 레지스터를 선택하기 위한 필드이다.",
        "명령어의 주소지정방식을 지정하는 필드이다.",
        "중앙처리장치에서 수행할 연산을 지정하는 필드이다.",
        "인터럽트 요청을 위한 제어 필드이다."
      ],
      "answer": 2,
      "units": [
        1
      ],
      "source": "past",
      "sourceLabel": "2019학년도 2학기 컴퓨터구조 1번",
      "explanation": "🧠 먼저 알아야 할 개념\n명령어는 보통 연산코드(OP code)와 오퍼랜드/주소 관련 필드로 구성된다. 연산코드는 '무슨 동작을 할 것인가'를, 주소 관련 필드는 '어떤 데이터를 대상으로 할 것인가'를 나타낸다.\n\n🔎 단계별 풀이\n1단계. ADD, SUB, LOAD 등 명령어 앞부분이 어떤 기능을 지정하는지 떠올린다.\n2단계. 실행할 연산의 종류를 지정하는 필드가 연산코드이다.\n3단계. 주소, 레지스터, 주소지정방식은 연산의 대상이나 접근법에 관한 별개의 정보임을 구분한다.\n\n✅ 정답과 근거\n③ 연산코드는 CPU가 수행할 연산을 지정하므로 정답이다.\n\n❌ 나머지 선택지는 왜 틀렸을까?\n① ① 데이터가 있는 주소/레지스터를 고르는 역할은 주소 또는 레지스터 지정 필드다.\n② ② 직접·간접·인덱스 등의 구분은 주소지정방식 필드의 역할이다.\n③ ③ 맞는 설명이다. 예를 들어 ADD는 덧셈, LOAD는 적재를 지시한다.\n④ ④ 인터럽트 요청은 일반적으로 별도의 제어 신호/기구와 관련된다.\n\n📌 시험 직전 기억하기\nOP code = 무엇을 할까? / 오퍼랜드·주소 = 무엇에 할까?",
      "shuffleOptions": false
    },
    {
      "id": "ca-2019-2-pilot-02",
      "prompt": "다음 중 그림의 컴퓨터 명령어 [ADD  X]에 관한 설명으로 적절한 것은?",
      "options": [
        "2-주소 컴퓨터 명령어이다.",
        "데이터 전송을 위한 컴퓨터 명령어이다.",
        "컴퓨터의 내부구조로 볼 때 누산기를 이용하는 컴퓨터 명령어이다.",
        "컴퓨터의 내부구조로 볼 때 다중 레지스터를 이용하는 컴퓨터 명령어이다."
      ],
      "answer": 2,
      "units": [
        1
      ],
      "source": "past",
      "sourceLabel": "2019학년도 2학기 컴퓨터구조 2번",
      "explanation": "🧠 먼저 알아야 할 개념\n1주소 명령어는 주소 필드가 하나이며 다른 피연산자는 누산기 AC에 암묵적으로 들어 있다. ADD X의 의미는 AC ← AC + M[X]이다.\n\n🔎 단계별 풀이\n1단계. ADD는 덧셈이므로 데이터 '전송'이 아니라 산술 연산에 해당한다.\n2단계. 명령어에 명시된 주소는 X 하나뿐이므로 1주소 명령어다.\n3단계. 명시되지 않은 두 번째 피연산자와 결과 저장 장소가 AC(누산기)라는 점을 확인한다.\n\n✅ 정답과 근거\n③ ADD X는 AC를 중심으로 연산하는 전형적인 누산기 구조의 1주소 명령어다.\n\n❌ 나머지 선택지는 왜 틀렸을까?\n① ① 주소 필드가 X 하나뿐이므로 2주소 명령어가 아니다.\n② ② LOAD·STORE 같은 명령이 주로 데이터 이동을 담당하며 ADD는 산술 명령이다.\n③ ③ 맞다. 내부적으로 AC 값과 M[X]를 더해 AC에 되돌린다.\n④ ④ ADD X라는 단일 주소 표기만으로 다중 범용 레지스터 구조라고 볼 수 없다.\n\n📌 시험 직전 기억하기\nADD X → AC ← AC + M[X] / M[X]는 기억장치 X번지의 내용",
      "shuffleOptions": false,
      "blocks": [
        {
          "type": "formula",
          "text": "ADD X\nAC ← AC + M[X]"
        }
      ]
    },
    {
      "id": "ca-2019-2-pilot-03",
      "prompt": "다음 6개의 명령어를 모두 실행한 뒤 X에 저장되는 값을 나타낸 수식은?",
      "options": [
        "X = (A + B) × C",
        "X = (A − B) × C",
        "X = (A + B) / C",
        "X = (A − B) + C"
      ],
      "answer": 1,
      "units": [
        1
      ],
      "source": "past",
      "sourceLabel": "2019학년도 2학기 컴퓨터구조 3번",
      "explanation": "🧠 먼저 알아야 할 개념\nLOAD는 AC에 값을 가져오고, SUB는 AC에서 빼며, STORE는 AC 내용을 기억장치에 저장한다. MUL은 AC에 피연산자를 곱한다. 대입의 오른쪽이 계산되고 왼쪽에 저장된다.\n\n🔎 단계별 풀이\n1단계. LOAD A 이후 AC = A다.\n2단계. SUB B 이후 AC = A − B다.\n3단계. STORE X 이후 기억장치 X에는 A − B가 기록된다.\n4단계. LOAD C 이후 AC = C다.\n5단계. MUL X 이후 AC = C × (A − B)다.\n6단계. STORE X로 최종 결과가 X에 저장된다.\n\n✅ 정답과 근거\n② X = (A − B) × C가 정확하다. 곱셈은 교환법칙이 성립하므로 C × (A − B)와 같다.\n\n❌ 나머지 선택지는 왜 틀렸을까?\n① ① SUB B를 ADD B로 착각했기 때문에 부호가 틀렸다.\n② ② 올바른 계산 결과다.\n③ ③ SUB를 ADD로, MUL을 DIV로 잘못 해석했다.\n④ ④ 마지막 연산은 ADD가 아니라 MUL이므로 곱셈이 되어야 한다.\n\n📌 시험 직전 기억하기\n각 명령을 따라가며 AC와 M[X] 값을 표로 써 보면 부호와 저장 순서를 틀리지 않는다.",
      "shuffleOptions": false,
      "blocks": [
        {
          "type": "code",
          "text": "LOAD  A    ; AC ← M[A]\nSUB   B    ; AC ← AC − M[B]\nSTORE X    ; M[X] ← AC\nLOAD  C    ; AC ← M[C]\nMUL   X    ; AC ← AC × M[X]\nSTORE X    ; M[X] ← AC"
        }
      ]
    },
    {
      "id": "ca-2019-2-pilot-04",
      "prompt": "위 프로그램의 (a), 즉 LOAD A가 실행될 때 일어나는 연산으로 알맞은 것은?",
      "options": [
        "AC ← AC × M[X]",
        "AC ← M[A]",
        "AC ← M[X]",
        "M[X] ← AC"
      ],
      "answer": 1,
      "units": [
        1
      ],
      "source": "past",
      "sourceLabel": "2019학년도 2학기 컴퓨터구조 4번",
      "explanation": "🧠 먼저 알아야 할 개념\nLOAD A는 기억장치 A번지의 내용을 누산기 AC에 적재한다. 화살표 왼쪽은 값을 받는 목적지이고, 오른쪽은 읽어오는 원천이다.\n\n🔎 단계별 풀이\n1단계. LOAD 명령은 덧셈·곱셈이 아닌 '읽어서 적재하기'다.\n2단계. 피연산자로 지정된 A번지의 내용 M[A]를 읽는다.\n3단계. 목적지는 누산기 AC이므로 AC ← M[A]로 표현한다.\n\n✅ 정답과 근거\n② AC ← M[A]가 정확하다.\n\n❌ 나머지 선택지는 왜 틀렸을까?\n① ① 곱셈은 MUL의 동작이며 피연산자도 X라서 맞지 않다.\n② ② LOAD A를 정확히 기호화한 식이다.\n③ ③ LOAD X라면 맞지만 지금 피연산자는 A다.\n④ ④ 저장(STORE X) 동작이며 화살표 방향이 반대다.\n\n📌 시험 직전 기억하기\nLOAD A = AC ← M[A] / STORE X = M[X] ← AC",
      "shuffleOptions": false,
      "blocks": [
        {
          "type": "formula",
          "text": "LOAD A  →  AC ← M[A]\nSTORE X →  M[X] ← AC"
        }
      ]
    },
    {
      "id": "ca-2019-2-pilot-05",
      "prompt": "위의 6개 명령어 프로그램과 관계가 깊은 명령어 형식은?",
      "options": [
        "3-주소 명령어",
        "2-주소 명령어",
        "1-주소 명령어",
        "0-주소 명령어"
      ],
      "answer": 2,
      "units": [
        1
      ],
      "source": "past",
      "sourceLabel": "2019학년도 2학기 컴퓨터구조 5번",
      "explanation": "🧠 먼저 알아야 할 개념\n명령어의 주소 수는 명시적으로 적힌 피연산자 주소 수로 구분한다. LOAD A, SUB B, STORE X처럼 명시된 주소가 하나이며 나머지는 AC에 암묵적으로 지정된다.\n\n🔎 단계별 풀이\n1단계. 각 명령어에서 A, B, X 등의 명시적 주소를 센다.\n2단계. LOAD A, SUB B, STORE X, MUL X에는 각각 주소가 하나뿐이다.\n3단계. 숨겨진 누산기 AC는 명령어에 적힌 주소 개수로 세지 않는다.\n\n✅ 정답과 근거\n③ 1주소 명령어 형식이다.\n\n❌ 나머지 선택지는 왜 틀렸을까?\n① ① 3주소 명령어는 예를 들어 ADD R1,R2,R3처럼 목적지와 두 원천을 모두 명시한다.\n② ② 2주소 명령어는 예를 들어 ADD R1,R2처럼 두 피연산자 위치를 명시한다.\n③ ③ 올바른 분류다. AC가 암묵적인 피연산자/결과 장소다.\n④ ④ 0주소 명령어는 주로 스택의 맨 위 원소를 암묵적으로 사용하는 구조다.\n\n📌 시험 직전 기억하기\n0주소↔스택 / 1주소↔누산기 / 2·3주소↔범용 레지스터",
      "shuffleOptions": false
    },
    {
      "id": "ca-2019-2-pilot-06",
      "prompt": "다음 중 컴퓨터 명령어와 컴퓨터의 내부구조와의 관계가 적절하게 연결된 것은?",
      "options": [
        "0-주소 명령 : 다중 레지스터를 이용한 구조",
        "1-주소 명령 : 단일 누산기를 이용한 구조",
        "2-주소 명령 : 스택을 이용한 구조",
        "3-주소 명령 : 프로그램 카운터를 이용한 구조"
      ],
      "answer": 1,
      "units": [
        1
      ],
      "source": "past",
      "sourceLabel": "2019학년도 2학기 컴퓨터구조 6번",
      "explanation": "🧠 먼저 알아야 할 개념\n명령어가 피연산자를 어디서 가져오는지에 따라 구조를 연결한다. 스택은 보통 0주소, 누산기 중심 구조는 1주소, 범용 레지스터 중심 구조는 2·3주소 명령과 잘 연결된다.\n\n🔎 단계별 풀이\n1단계. 주소가 0개인 경우 피연산자 위치가 스택 맨 위처럼 암묵적으로 정해진다.\n2단계. 주소가 1개인 경우 다른 피연산자가 보통 AC에 있다.\n3단계. 여러 피연산자를 명시하는 2·3주소 구조는 범용 레지스터와 관련되며, PC는 명령어 주소를 관리하는 레지스터다.\n\n✅ 정답과 근거\n② 1주소 명령은 단일 누산기 구조와 연계되는 전형적인 형식이다.\n\n❌ 나머지 선택지는 왜 틀렸을까?\n① ① 0주소 명령은 일반적으로 스택 구조와 연결된다.\n② ② 옳다. 한 주소는 명시되고 나머지 피연산자는 AC에 있다.\n③ ③ 2주소 명령은 대개 범용 레지스터 구조와 관련된다.\n④ ④ PC(프로그램 카운터)는 다음 명령어 주소용이지, 3주소 연산의 피연산자 구조를 뜻하지 않는다.\n\n📌 시험 직전 기억하기\n0 = 스택, 1 = AC, 2·3 = 일반적으로 레지스터",
      "shuffleOptions": false
    },
    {
      "id": "ca-2019-2-pilot-07",
      "prompt": "직접 주소지정방식과 간접 주소지정방식을 이용한다면 각각의 유효주소는?",
      "options": [
        "500, 400",
        "500, 818",
        "818, 456",
        "818, 900"
      ],
      "answer": 1,
      "units": [
        1
      ],
      "source": "past",
      "sourceLabel": "2019학년도 2학기 컴퓨터구조 7번",
      "explanation": "🧠 먼저 알아야 할 개념\n유효주소(EA)는 실제 피연산자가 저장된 기억장치 주소다. 직접주소에서는 EA=A, 간접주소에서는 EA=M[A]가 된다. 이 문제의 명령어 주소 필드는 500이며 M[500]=818이다.\n\n🔎 단계별 풀이\n1단계. 직접주소: 명령어 주소 필드 A=500을 그대로 사용하므로 EA=500이다.\n2단계. 간접주소: 먼저 500번지에서 주소 818을 읽는다.\n3단계. 실제 피연산자가 들어 있는 주소는 818이므로 간접주소의 EA=818이다.\n\n✅ 정답과 근거\n② 직접 EA=500, 간접 EA=818이다. 이 문항은 데이터 값이 아닌 '유효주소'를 묻는다.\n\n❌ 나머지 선택지는 왜 틀렸을까?\n① ① 400은 R1의 값으로, 직접/간접 유효주소 계산에 필요하지 않다.\n② ② 맞다. 두 방식의 EA는 각각 500, 818이다.\n③ ③ 818은 간접 유효주소, 456은 M[818]의 데이터 값이다. 서로 다른 개념을 혼동했다.\n④ ④ 900은 인덱스 주소지정방식에서 R1+A를 계산한 주소다.\n\n📌 시험 직전 기억하기\n직접 EA=A / 간접 EA=M[A] / 주소와 그 주소에 저장된 값은 반드시 구별한다.",
      "shuffleOptions": false,
      "materialId": "ca-2019-2-addressing"
    },
    {
      "id": "ca-2019-2-pilot-08",
      "prompt": "간접 주소지정방식과 상대 주소지정방식을 이용한다면 각각 어떤 값이 AC에 적재되는가?",
      "options": [
        "456, 502",
        "456, 700",
        "500, 818",
        "818, 456"
      ],
      "answer": 1,
      "units": [
        1
      ],
      "source": "past",
      "sourceLabel": "2019학년도 2학기 컴퓨터구조 8번",
      "explanation": "🧠 먼저 알아야 할 개념\n간접주소에서 EA=M[A], 적재값=M[EA]다. 상대주소에서는 EA=PC(명령어 인출 후 값)+A를 이용한다. 명령어가 두 워드(256,257)를 차지하므로 실행 시점의 PC는 258이고 주소 필드 A=500이다.\n\n🔎 단계별 풀이\n1단계. 간접주소: M[500]=818이므로 EA=818, 그리고 AC=M[818]=456.\n2단계. 상대주소: 명령어 인출 후 PC=258이므로 EA=258+500=758.\n3단계. M[758]=700이므로 상대주소 방식으로 적재되는 값은 700이다.\n4단계. 두 값을 순서대로 쓰면 456,700이다.\n\n✅ 정답과 근거\n② AC에 간접주소 방식으로 456, 상대주소 방식으로 700이 들어간다.\n\n❌ 나머지 선택지는 왜 틀렸을까?\n① ① 502는 M[756]이며, PC를 인출 후 값 258이 아니라 256으로 사용했을 때의 오답이다.\n② ② 맞다. 두 단계 간접 참조와 PC 증가를 정확히 적용했다.\n③ ③ 500은 주소 필드의 값, 818은 간접 유효주소로서 적재되는 '데이터 값'이 아니다.\n④ ④ 818은 M[500]으로 얻은 주소를 데이터로 혼동한 값이다.\n\n📌 시험 직전 기억하기\n상대주소 문제는 'PC가 언제 증가하는가'를 먼저 확인한다. 이 문제는 2워드 인출 후 PC=258.",
      "shuffleOptions": false,
      "materialId": "ca-2019-2-addressing"
    },
    {
      "id": "ca-2019-2-pilot-09",
      "prompt": "인덱스 주소지정방식과 레지스터 주소지정방식을 이용한다면 각각 어떤 값이 AC에 적재되는가?",
      "options": [
        "458, 400",
        "500, 818",
        "800, 818",
        "900, 800"
      ],
      "answer": 0,
      "units": [
        1
      ],
      "source": "past",
      "sourceLabel": "2019학년도 2학기 컴퓨터구조 9번",
      "explanation": "🧠 먼저 알아야 할 개념\n인덱스 주소지정은 EA=주소 필드 A+인덱스 레지스터 값이다. 레지스터 주소지정은 기억장치에서 주소를 더 읽는 것이 아니라, 지정된 레지스터의 내용을 피연산자로 사용한다.\n\n🔎 단계별 풀이\n1단계. 인덱스주소: A=500, R1=400이므로 EA=900.\n2단계. M[900]=458이므로 인덱스 방식의 AC 적재값은 458.\n3단계. 레지스터 주소지정: R1의 내용 400을 직접 AC로 적재한다.\n4단계. 따라서 순서대로 458,400이다.\n\n✅ 정답과 근거\n① 인덱스 방식 458, 레지스터 방식 400이 정확하다.\n\n❌ 나머지 선택지는 왜 틀렸을까?\n① ① 맞다. EA=900에서 읽은 데이터 458과 R1 내용 400을 구분했다.\n② ② 주소 필드와 간접주소를 섞은 값이다.\n③ ③ M[400]=800 같은 기억장치 내용을 레지스터 R1 자체 값과 혼동한 경우다.\n④ ④ 900은 인덱스 방식의 유효주소이지 AC에 적재되는 데이터가 아니다.\n\n📌 시험 직전 기억하기\n인덱스 EA=A+R1 / AC=M[EA]; 레지스터 방식 AC=R1. 유효주소 900과 데이터값 458은 다르다.",
      "shuffleOptions": false,
      "materialId": "ca-2019-2-addressing"
    }
  ],
  "materials": {
    "ca-2019-2-addressing": {
      "blocks": [
        {
          "type": "heading",
          "text": "7~9번 공통 자료 · 기억장치 및 레지스터"
        },
        {
          "type": "text",
          "text": "명령어는 256, 257번지의 두 워드에 저장되어 있다. 현재 PC=256, R1=400, 명령어의 주소 필드 A=500이다. 연산코드는 '피연산자를 AC에 적재하라'이다."
        },
        {
          "type": "table",
          "headers": [
            "기억장치 주소",
            "기억장치 내용"
          ],
          "rows": [
            [
              "400",
              "800"
            ],
            [
              "500",
              "818"
            ],
            [
              "756",
              "502"
            ],
            [
              "758",
              "700"
            ],
            [
              "800",
              "300"
            ],
            [
              "818",
              "456"
            ],
            [
              "900",
              "458"
            ]
          ]
        },
        {
          "type": "note",
          "text": "원본 PDF 1쪽의 기억장치 그림을 텍스트 표로 재구성했다. 유효주소와 그 주소에 저장된 값은 서로 다르다."
        }
      ]
    }
  },
  "exam": {
    "id": "ca-2019-2-pilot",
    "year": 2019,
    "title": "2019학년도 2학기 컴퓨터구조 · 상세 풀이 시범 (1~9번)",
    "questionIds": [
      "ca-2019-2-pilot-01",
      "ca-2019-2-pilot-02",
      "ca-2019-2-pilot-03",
      "ca-2019-2-pilot-04",
      "ca-2019-2-pilot-05",
      "ca-2019-2-pilot-06",
      "ca-2019-2-pilot-07",
      "ca-2019-2-pilot-08",
      "ca-2019-2-pilot-09"
    ]
  }
};
const subjectsPath=join(root,"private/data/subjects.json");
const subjects=JSON.parse(await readFile(subjectsPath,"utf8"));
if(!Array.isArray(subjects))throw Error("subjects.json 형식이 올바르지 않습니다.");
const subject=subjects.find(s=>/컴퓨터\s*구조/.test(s.name||""));
if(!subject)throw Error("컴퓨터구조 과목이 등록되어 있지 않습니다. 과목을 먼저 등록하세요.");
if(subject.type!=="theory")throw Error("컴퓨터구조가 이론형(type: theory) 과목으로 등록되지 않았습니다.");
const path=join(root,"private/data",subject.id,"question-bank.json");
let bank;
try{bank=JSON.parse(await readFile(path,"utf8"));}
catch(e){if(e.code!=="ENOENT")throw e;bank={questions:[],materials:{},exams:[]};}
if(!Array.isArray(bank.questions)||!Array.isArray(bank.exams))throw Error("기존 문제은행 형식 오류. 원본을 변경하지 않았습니다.");
if(bank.materials && typeof bank.materials!=="object")throw Error("기존 자료 형식 오류.");
const backed=join(root,"private","backups","computer-architecture-exam");
await mkdir(backed,{recursive:true});
try{await copyFile(path,join(backed,"question-bank-"+Date.now()+".json"));}
catch(e){if(e.code!=="ENOENT")throw e;}
const ids=new Set(seed.questions.map(q=>q.id));
bank.questions=bank.questions.filter(q=>!ids.has(q.id)).concat(seed.questions);
bank.materials={...bank.materials,...seed.materials};
bank.exams=bank.exams.filter(e=>e.id!==seed.exam.id).concat(seed.exam);
const seen=new Set();
for(const q of bank.questions){if(!q.id||seen.has(q.id)||q.options?.length!==4||!Number.isInteger(q.answer)||q.answer<0||q.answer>3)throw Error("기존 또는 신규 문제 데이터 오류: "+q.id);seen.add(q.id);}
for(const e of bank.exams){if(!Array.isArray(e.questionIds)||e.questionIds.some(id=>!seen.has(id)))throw Error("기출 시험의 문항 ID 누락");}
await mkdir(dirname(path),{recursive:true});
const tmp=path+".tmp-"+process.pid;
try{await writeFile(tmp,JSON.stringify(bank,null,2)+"\n",{flag:"wx"});await rename(tmp,path);}
catch(e){throw Error("문제은행 저장 실패: "+e.message);}
console.log("컴퓨터구조 2019년 2학기 1~9번 상세 풀이 시범 등록 완료");
console.log("기존 문항 유지 · 현재 전체 "+bank.questions.length+"문항 / 기출 세트 "+bank.exams.length+"개");
console.log("기존 vault는 변경하지 않았습니다. 확인 후 npm run encrypt를 실행하세요.");
