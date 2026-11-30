/** 2019학년도 2학기 컴퓨터구조 기출 1~9번: 안전한 로컬 설치. 기존 자료/과목/기출 유지. */
import { readFile, writeFile, mkdir, copyFile, rename, mkdtemp, rm } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { tmpdir } from "node:os";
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

/*
 * Deep explanations are question-specific rather than a repeated compulsory template.
 * The original PDF figures are embedded as PNG data URIs in encrypted question-bank.json.
 */
const h = (title, text) => [{type:"heading",text:title},{type:"text",text}];
const table = (headers, rows) => ({type:"table",headers,rows});
const note = (text) => ({type:"note",text});
const important = (text) => ({type:"important",text});
const formula = (text) => ({type:"formula",text});
const steps = (...items) => ({type:"steps",items});
const key = {
  "01": {
    explanationBlocks: [
      ...h("명령어는 무엇으로 구성될까?","CPU 명령어는 일반적으로 ‘수행할 동작’과 ‘동작에 필요한 피연산자 위치/값’을 나타내는 정보로 구성됩니다. OP code(Operation code)는 ADD(더하기), SUB(빼기), LOAD(불러오기), STORE(저장하기)처럼 CPU가 무슨 동작을 실행할지 지정하는 부분입니다."),
      table(["필드","담당하는 정보","예시"],[
        ["연산코드(OP code)","어떤 연산을 수행할지","ADD, LOAD, AND"],
        ["주소/레지스터 필드","어디에 있는 값으로 연산할지","X, R1, M[500]"],
        ["주소지정방식 필드(해당 명령어 형식에 존재할 때)","주소를 어떻게 해석할지","직접주소, 간접주소, 즉치주소"]
      ]),
      ...h("명령어 예제로 구별하기","ADD X에서는 ADD가 연산코드이고 X는 피연산자 위치를 나타냅니다. 만약 누산기 방식이라면 AC ← AC + M[X]로 동작합니다. LOAD R1, [500] 같은 다른 명령어 형식에서도 LOAD는 ‘동작’, 나머지는 대상 및 그 위치입니다."),
      important("암기 포인트: OP code = 무엇을 할까? / 주소·오퍼랜드 = 무엇을 대상으로 할까?"),
    ],
    optionExplanations: [
      "주소나 레지스터를 고르는 설명입니다. OP code가 아니라 피연산자/주소 관련 필드의 역할입니다.",
      "주소를 해석하는 방법(직접·간접·즉치 등)을 나타내는 정보입니다. 연산의 종류와 다릅니다.",
      "정답. CPU가 실행할 연산의 종류를 나타내는 필드가 바로 OP code입니다.",
      "인터럽트 제어를 나타내는 일반적인 OP code 설명은 아닙니다."
    ]
  },
  "02": {
    explanationBlocks: [
      ...h("왜 ADD X를 누산기 구조로 볼까?","문제의 ADD X는 연산 종류 ADD와 명시적 주소 X 하나만 적혀 있습니다. 빠진 다른 피연산자와 연산 결과의 저장 장소는 누산기(AC)라고 가정하는 전형적인 1주소 명령입니다."),
      formula("ADD X\nAC ← AC + M[X]\n\nAC : 누산기 안의 기존 값\nM[X] : 기억장치 X번지에 저장된 값"),
      ...h("0·1·2·3주소 명령어를 함께 비교해 봅시다","‘주소 수’란 명령어 안에 명시적으로 적힌 피연산자 위치의 개수입니다. CPU 내부에 레지스터가 실제로 몇 개 있는지 센 것이 아닙니다."),
      table(["형식","명령어 예시","의미 및 전형적 구조"],[
        ["0주소","ADD","스택의 맨 위 두 값을 꺼내 더하고 결과를 스택에 넣음"],
        ["1주소","ADD X","AC ← AC + M[X]; 누산기 AC를 암묵적으로 사용"],
        ["2주소","ADD R1, R2","R1 ← R1 + R2; 목적지가 원천 중 하나와 겹침"],
        ["3주소","ADD R1, R2, R3","R1 ← R2 + R3; 목적지와 두 원천을 모두 명시"]
      ]),
      note("주의: 표는 명령어 구성 원리를 이해하기 위한 전형적인 예시입니다. 실제 CPU의 명령어 집합에 따라 표기·피연산자 수 및 처리 방식이 달라질 수 있습니다."),
      important("1주소 명령어라고 해서 계산할 값이 하나뿐이라는 뜻이 아닙니다. 명시적 주소가 하나이고, 나머지 피연산자는 누산기처럼 암묵적으로 정해진다는 뜻입니다.")
    ],
    optionExplanations: [
      "명시적 주소는 X 하나뿐입니다. 2주소 명령어라면 보통 두 피연산자 위치가 명령어에 적힙니다.",
      "ADD는 덧셈에 해당하는 산술 연산입니다. LOAD와 STORE가 대표적인 데이터 전송 명령입니다.",
      "정답. AC에 있던 값과 M[X]를 더해 AC에 저장하는 누산기 중심 명령입니다.",
      "다중 범용 레지스터 구조는 보통 R1, R2 같은 레지스터 지정이 명시적인 2·3주소 명령어와 연관됩니다."
    ]
  },
  "03": {
    explanationBlocks: [
      ...h("먼저 LOAD / SUB / STORE / MUL의 뜻 확인","명령어를 따라갈 때는 ‘현재 AC 값’과 ‘기억장치 X번지의 값’을 구별해야 합니다. LOAD는 AC에 가져오기, SUB는 AC에서 빼기, STORE는 AC를 메모리에 저장하기, MUL은 AC에 곱하기입니다."),
      table(["실행한 명령","AC의 값","M[X]의 값"],[
        ["LOAD A","A","아직 결정되지 않음"],
        ["SUB B","A − B","변경 없음"],
        ["STORE X","A − B","A − B"],
        ["LOAD C","C","A − B"],
        ["MUL X","C × (A − B)","A − B"],
        ["STORE X","C × (A − B)","C × (A − B)"]
      ]),
      ...h("왜 저장 순서가 중요한가?","세 번째 STORE X는 계산 중간 결과 A − B를 메모리에 보관하는 역할입니다. 그 뒤 LOAD C가 AC를 덮어쓰더라도 M[X]의 중간 결과는 남아 있습니다. 다섯 번째 MUL X가 이 값을 다시 읽어 최종 곱셈을 수행합니다."),
      formula("X = (A − B) × C"),
      important("명령어 추적 문제는 식을 한 번에 외우지 말고 AC와 메모리 값을 매 단계 나누어 기록하세요.")
    ],
    optionExplanations: [
      "SUB B를 ADD B로 읽으면 생기는 오답입니다. 실제로는 A에서 B를 뺍니다.",
      "정답. 먼저 A − B를 저장하고, C를 곱한 결과를 다시 X에 저장합니다.",
      "ADD와 DIV가 아니라 SUB와 MUL을 실행합니다.",
      "마지막 계산은 덧셈이 아니라 곱셈입니다."
    ]
  },
  "04": {
    explanationBlocks: [
      ...h("LOAD 명령의 방향부터 확인","LOAD A는 기억장치 A번지의 내용을 CPU 안의 누산기 AC로 불러오는 명령입니다. 화살표 ← 왼쪽이 값을 받는 곳이고, 오른쪽이 값을 가져오는 곳입니다."),
      formula("LOAD A   →   AC ← M[A]\nSTORE X  →   M[X] ← AC"),
      ...h("헷갈리기 쉬운 두 동작","LOAD는 메모리 → 레지스터, STORE는 레지스터 → 메모리입니다. 문제에 적힌 주소 문자가 A인지 X인지도 반드시 확인해야 합니다."),
      note("M[A]는 ‘기억장치 A번지의 내용’을 의미합니다. M[A]를 문자 A 자체나 주소 A와 혼동하지 마세요.")
    ],
    optionExplanations: [
      "AC에 M[X]를 곱하는 것은 MUL X에 대응합니다.",
      "정답. A번지의 내용을 AC에 적재합니다.",
      "LOAD X의 동작이라면 맞지만 문제의 명령어는 LOAD A입니다.",
      "STORE X와 같은 저장 방향입니다. LOAD A와 반대입니다."
    ]
  },
  "05": {
    explanationBlocks: [
      ...h("명령어 주소 수는 무엇을 세는 걸까?","LOAD A, SUB B, STORE X, MUL X에는 주소 필드가 각각 하나씩 나타납니다. 연산에 필요한 나머지 값/결과는 명령어에 적지 않은 누산기 AC에 암묵적으로 배정됩니다. 그래서 1주소 명령어입니다."),
      table(["주소 수","표준 예시","암묵적으로 이용하는 것 또는 특징"],[
        ["0주소","ADD","스택 최상위 피연산자"],
        ["1주소","SUB X","AC에 있는 값과 M[X]를 연산"],
        ["2주소","SUB R1, R2","R1 ← R1 − R2"],
        ["3주소","SUB R1, R2, R3","R1 ← R2 − R3"]
      ]),
      ...h("2주소와 3주소를 왜 구별할까?","2주소 명령어는 결과를 원래 피연산자 하나의 자리에 덮어쓰는 경우가 많습니다. 3주소 명령어는 목적지와 두 원천을 따로 지정하므로 원래 피연산자를 보존하기 쉽습니다. 대신 일반적으로 주소 지정 필드가 더 필요합니다."),
      important("암기: 0주소=스택 / 1주소=누산기 / 2·3주소=범용 레지스터 기반 예시")
    ],
    optionExplanations: [
      "3주소는 목적지와 원천 두 개를 명시하는 형식입니다. 각 명령에는 A, B, X 등 주소 하나만 있습니다.",
      "2주소는 보통 피연산자 위치 두 개를 명시합니다. 현재 프로그램과 다릅니다.",
      "정답. 각 명령어에 주소 하나만 표현하며 AC는 암묵적으로 사용합니다.",
      "0주소 구조라면 ADD처럼 피연산자를 스택에서 암묵적으로 처리하고 주소를 명시하지 않는 전형적인 경우입니다."
    ]
  },
  "06": {
    explanationBlocks: [
      ...h("명령어 형식과 CPU 구조 연결하기","이 문제는 명령어에 표기된 피연산자 주소 수가 어느 내부구조와 전형적으로 결합되는지를 묻습니다. 주소의 개수와 CPU가 가진 레지스터 전체 수는 다른 개념입니다."),
      table(["명령어 형식","전형적인 내부구조","이유"],[
        ["0주소","스택 기반","피연산자 위치가 스택의 맨 위로 암묵적으로 정해짐"],
        ["1주소","누산기(AC) 중심","한 피연산자만 명시하고 다른 하나는 AC 사용"],
        ["2주소","범용 레지스터 기반","두 피연산자 위치를 명시; 하나가 결과 목적지일 수 있음"],
        ["3주소","범용 레지스터 기반","목적지와 두 원천을 별도 명시"]
      ]),
      ...h("왜 PC는 정답이 아닌가?","PC(Program Counter)는 다음에 인출할 명령어의 주소를 관리합니다. 피연산자 주소를 몇 개 명시하는지에 따라 형식을 구분하는 설명과 직접 연결되지 않습니다."),
      important("문제의 ②번만 ‘1주소 명령어 ↔ 단일 누산기’가 맞게 연결된 보기입니다.")
    ],
    optionExplanations: [
      "0주소 명령어의 대표 구조는 다중 레지스터가 아니라 스택 구조입니다.",
      "정답. 명시적인 주소 하나 외에 누산기를 암묵적으로 이용합니다.",
      "스택은 대표적으로 0주소 명령어와 연결됩니다. 2주소는 주로 범용 레지스터 구조를 사용합니다.",
      "PC는 명령어 실행 순서를 가리키는 레지스터입니다. 3주소 형식의 특징이 아닙니다."
    ]
  },
  "07": {
    explanationBlocks: [
      ...h("공통 그림을 먼저 읽는 방법","그림에는 PC=256, R1=400, AC(적재 대상), 명령어 주소 필드 A=500이 보입니다. 오른쪽 기억장치 표는 ‘왼쪽=주소’, ‘오른쪽=그 주소에 저장된 내용’을 뜻합니다. 예를 들어 M[500]=818은 500번지에 818이라는 값이 들어 있다는 뜻이지, 500번지가 곧 818번지라는 뜻이 아닙니다."),
      table(["표기","읽는 방법"],[
        ["A = 500","명령어에 적힌 주소 필드 값이 500"],
        ["M[500] = 818","500번지에 저장된 내용은 818"],
        ["M[818] = 456","818번지에 저장된 내용은 456"],
        ["R1 = 400","R1 레지스터에 저장된 값은 400"]
      ]),
      ...h("주소지정방식 전체 개념 정리","EA(Effective Address, 유효주소)는 실제 데이터가 저장된 기억장치 주소입니다. 다만 즉치주소와 레지스터 주소지정은 데이터를 직접 가져오므로 일반적인 메모리 EA를 구하는 방식과 다릅니다."),
      table(["방식","어떤 값을 읽나?","이 그림으로 계산하면"],[
        ["즉치(Immediate)","명령어 필드에 들어 있는 값 자체","값 500"],
        ["직접(Direct)","주소 A가 가리키는 메모리의 내용","EA=500, 값 M[500]=818"],
        ["간접(Indirect)","M[A]를 주소로 다시 사용","EA=818, 값 M[818]=456"],
        ["레지스터(Register)","지정된 R1 자체의 값","값 400"],
        ["레지스터 간접(Register indirect)","R1의 내용을 메모리 주소로 사용","EA=400, 값 M[400]=800"],
        ["인덱스(Indexed)","주소 A에 인덱스 레지스터 값 더하기","EA=500+400=900, 값 M[900]=458"],
        ["상대(Relative)","명령어 인출 뒤 PC에 변위 A 더하기","EA=258+500=758, 값 M[758]=700"]
      ]),
      ...h("7번에서 요구하는 건 무엇인가?","유효주소(EA)를 물었습니다. AC에 들어갈 데이터가 아닙니다. 직접 EA는 A=500이고 간접 EA는 M[A]=M[500]=818입니다."),
      formula("직접: EA = A = 500\n간접: EA = M[A] = M[500] = 818"),
      important("이 문제의 정답은 ② (500, 818). EA(주소)를 묻는지, 그 주소의 값(M[EA])을 묻는지 먼저 밑줄을 그으세요.")
    ],
    optionExplanations: [
      "500은 직접주소의 EA가 맞지만 400은 R1의 값입니다. 간접주소의 EA는 M[500]=818입니다.",
      "정답. 직접주소 EA=500, 간접주소 EA=818입니다.",
      "818은 간접주소의 EA이고, 456은 M[818]의 실제 데이터 값입니다. 주소와 값을 섞었습니다.",
      "900은 인덱스 방식에서 500+R1(400)으로 구한 EA입니다."
    ]
  },
  "08": {
    explanationBlocks: [
      ...h("7번과 다른 질문: ‘AC에 적재되는 값’","7번은 유효주소를 물었지만 8번은 실제로 AC에 들어가는 데이터를 물었습니다. 이때는 EA를 계산한 뒤 기억장치 내용 M[EA]까지 한 번 더 확인해야 합니다."),
      ...h("간접 주소지정: 주소를 두 번 따라가세요","명령어의 A=500 → 500번지의 내용 M[500]=818을 ‘새 주소’로 사용 → 818번지의 내용 M[818]=456을 AC에 적재합니다."),
      formula("간접: EA=M[500]=818\nAC ← M[EA] = M[818] = 456"),
      ...h("상대 주소지정: PC가 왜 258인가?","공통 자료에서 명령어는 256번지와 257번지에 걸쳐 있는 2워드 명령어입니다. 인출이 끝난 다음 PC는 다음 명령 위치인 258을 가리킵니다. 상대주소는 이 PC에 A(변위) 500을 더합니다."),
      steps("명령어가 점유한 주소: 256, 257 → 다음 명령 주소 PC=258","유효주소 EA=258+500=758","기억장치 표에서 M[758]=700 확인","따라서 AC에 700 적재"),
      formula("상대: EA=PC+A=258+500=758\nAC ← M[758]=700"),
      note("PC를 인출 전 값 256으로 사용하면 EA=756, M[756]=502가 되어 ①번의 함정에 빠집니다. 다른 시험 문제에서는 PC 기준 시점을 반드시 문제의 명령어 길이/인출 설명으로 확인하세요."),
      important("정답 ②: 간접주소 456 / 상대주소 700")
    ],
    optionExplanations: [
      "456은 간접주소 결과로 맞지만 502는 PC=256을 그대로 더해 EA=756을 사용했을 때 나오는 값입니다. 명령어 인출 후 PC=258입니다.",
      "정답. 간접주소 M[818]=456, 상대주소 M[758]=700입니다.",
      "500과 818은 주소 필드와 중간 주소이지 AC에 저장되는 최종 데이터가 아닙니다.",
      "818은 간접주소 계산 중 얻은 유효주소일 뿐 실제 적재 데이터는 M[818]=456입니다."
    ]
  },
  "09": {
    explanationBlocks: [
      ...h("같은 R1=400을 쓰더라도 역할이 다릅니다","인덱스 주소지정방식에서 R1은 주소를 계산하는 데 사용하지만, 레지스터 주소지정방식에서는 R1의 내용 자체가 데이터입니다. 같은 400이어도 어떤 방식인지에 따라 의미가 달라집니다."),
      table(["주소지정방식","계산","AC에 들어갈 값"],[
        ["인덱스","EA=500+R1=500+400=900","M[900]=458"],
        ["레지스터","R1 자체를 사용","R1=400"],
        ["레지스터 간접(비교)","EA=R1=400","M[400]=800"]
      ]),
      ...h("가장 흔한 오답 패턴","900을 구하고 계산을 끝내면 유효주소를 적재 데이터로 착각합니다. 반대로 레지스터 주소지정에서 M[400]까지 읽으면 레지스터 간접주소지정과 혼동한 것입니다."),
      formula("인덱스: AC ← M[A + R1] = M[900] = 458\n레지스터: AC ← R1 = 400"),
      important("정답 ①: 458, 400 / 핵심은 ‘주소’와 ‘주소에 저장된 값’을 구분하기")
    ],
    optionExplanations: [
      "정답. 인덱스주소의 실제 데이터 M[900]=458과 레지스터 R1=400을 올바르게 구했습니다.",
      "500은 주소 필드 값이고 818은 M[500]입니다. 둘 모두 이 문항의 적재 결과가 아닙니다.",
      "800은 M[400]으로 레지스터 간접주소지정에서 얻을 수 있는 값입니다. 레지스터 직접 방식과 다릅니다.",
      "900은 인덱스 방식에서 얻은 EA이지 AC에 적재되는 최종 데이터가 아닙니다."
    ]
  }
};

// 7~9번은 각각 독립적으로 학습해도 이해할 수 있도록 전체 주소지정방식 비교를 제공합니다.
const addressingReference = [
  {type:"heading",text:"주소지정방식 비교 · 한 문제로 전체 복습"},
  {type:"table",headers:["방식","피연산자를 찾는 방법","이 그림에서 값"],rows:[
    ["즉치","명령어 안에 들어 있는 숫자 자체","500"],
    ["직접","A가 기억장치 주소: AC=M[A]","M[500]=818"],
    ["간접","A→M[A]를 주소로 다시 사용: AC=M[M[A]]","M[818]=456"],
    ["레지스터","R1 값 자체: AC=R1","400"],
    ["레지스터 간접","R1을 주소로 사용: AC=M[R1]","M[400]=800"],
    ["인덱스","EA=A+R1, AC=M[EA]","M[900]=458"],
    ["상대","EA=PC+A, AC=M[EA]","M[758]=700 (인출 후 PC=258)"]
  ]},
  {type:"note",text:"EA는 ‘데이터가 저장된 주소’입니다. AC에 적재될 값은 보통 M[EA]를 한 번 더 확인합니다. 단, 즉치·레지스터 지정은 값 자체를 사용합니다."}
];
for(const num of ["08","09"]){
  const target=key[num];
  target.explanationBlocks.push(...addressingReference);
}
for(const q of seed.questions){
  const n=q.id.match(/-(\d\d)$/)?.[1];
  const content=key[n];
  if(!content)throw new Error("Missing explanation for "+q.id);
  q.explanationBlocks=content.explanationBlocks;
  q.optionExplanations=content.optionExplanations;
  delete q.explanation;
}
const figureSpecs = [
  {name:"add-x",page:1,x:0.04,y:0.352,w:0.44,h:0.048,questions:["02"]},
  {name:"accumulator-program",page:1,x:0.03,y:0.519,w:0.43,h:0.115,questions:["03","04","05"]},
  {name:"addressing-memory-original",page:1,x:0.578,y:0.332,w:0.37,h:0.302,material:"ca-2019-2-addressing"}
];
const exec = promisify(execFile);
async function installFigures(pdfPath){
  if(!pdfPath)throw new Error('원본 PDF 경로가 필요합니다. 사용법: node scripts/install-computer-architecture-2019-demo.mjs "/Users/.../248-컴퓨터구조-3학년-3교시.pdf"');
  try{await readFile(pdfPath)}catch{throw new Error("원본 PDF를 찾을 수 없습니다: "+pdfPath)}
  const dir=await mkdtemp(join(tmpdir(),"my-study-exam-pdf-"));
  try{
    for(const f of figureSpecs){
      const dest=join(dir,f.name+".png");
      await exec("swift",[join(root,"scripts/extract-exam-figure.swift"),pdfPath,
        String(f.page),String(f.x),String(f.y),String(f.w),String(f.h),dest],{timeout:120000});
      const bytes=await readFile(dest);
      if(!bytes.length||bytes.length>6*1024*1024)throw Error("이미지 크기 오류: "+f.name);
      const image={type:"image",src:"data:image/png;base64,"+bytes.toString("base64"),
                   alt:"2019학년도 2학기 컴퓨터구조 기출문제 원본 PDF의 그림",
                   caption:"기출문제 원본 그림 (2019학년도 2학기, 1쪽)"};
      if(f.material){
        const material=seed.materials[f.material];
        material.blocks=[{type:"heading",text:"7~9번 공통 그림 · 원본 시험지"},image,{type:"text",text:"원본 그림의 숫자와 표를 그대로 보고 푸세요. 주소지정방식별 풀이와 전체 개념 비교는 정답을 선택한 뒤 표시됩니다."}];
      } else {
        for(const n of f.questions){
          const q=seed.questions.find(q=>q.id.endsWith("-"+n));
          q.blocks=[image,...(q.blocks??[])];
        }
      }
    }
  }finally{await rm(dir,{recursive:true,force:true})}
}
await installFigures(process.argv[2]);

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
