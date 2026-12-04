// Reconstructed question-display aids, not original PDF images.
// Applied only to the decrypted bank at runtime; original vault bytes are preserved.
// Reference: 2017–2019 KNOU exam pages, verified against original PDFs.
const code = text => ({type:"code",text});
const text = text => ({type:"text",text});
const diagram = kind => ({type:"examDiagram",kind});
const table = (headers,rows) => ({type:"table",headers,rows});
const memory = [
  ["A","기억된 데이터의 내용을 이용해 필요한 데이터를 찾고 읽는다."],
  ["B","프로그램의 허용 주소 공간이 주기억장치 용량을 초과할 때 보조기억장치 일부까지 활용한다."],
  ["C","주기억장치보다 빠른 소자로 구성하여 CPU와 주기억장치의 속도 차이를 줄인다."],
  ["D","한 기억장치 사이클 동안 여러 단어를 읽어 데이터 읽기 속도를 높인다."]
];
const byQuestion = new Map([
  ["ca-2019-2-pilot-25", [code("T₀ : MAR ← IR(adrs)\nT₁ : MBR ← M[MAR]\nT₂ : AC ← MBR")]],
  ["ca-2019-2-pilot-27", []],
  ["ca-2018-2-02", []],
  ["ca-2018-2-09", [code("Y·T₁ : R0 ← R0 + R1\n(NOT Y)·T₁ : R0 ← R0 + NOT(R1) + 1")]],
  ["ca-2018-2-24", [code("T₀ : MAR ← PC\nT₁ : MBR ← M[MAR], PC ← PC + 1\nT₂ : IR ← MBR")]],
  ["ca-2018-2-25", [code("T₀ : MAR ← IR(adrs)\nT₁ : MBR ← AC\nT₂ : M[MAR] ← MBR")]],
  ["ca-2018-2-27", []],
  ["ca-2017-2-06", [code("T₁ + T₂ : R0 ← NOT(R2) + 1,\n          R3 ← R4 ∧ R5")]],
  ["ca-2017-2-22", []],
]);
const materials = {
  "ca-2019-2-memory-definitions":[table(["구분","설명"],memory)],
  "ca-2018-2-cpu-original":[diagram("cpu")],
  "cs-intro-2019-bst":[diagram("bst")],
  "cs-intro-2019-logic-gates":[diagram("gates")],
  "cs-intro-2019-erd":[diagram("erd")],
  "cs-intro-2019-postorder-tree":[diagram("tree")],
  "cs-intro-2019-graph-adjacency":[diagram("graph"),table(["","1","2","3","4"],[["1","0","1","0","1"],["2","1","0","1","0"],["3","0","1","0","1"],["4","1","0","1","0"]])],
};
// 2019 final exam page 2: question labels refer to the original common diagram.
// Apply these changes after decrypting; never rewrite encrypted original files.
const control2019 = {
  "ca-2019-2-pilot-18": {
    prompt:"그림에서 ㉰에 관련된 내용으로 적절한 것은?",
    options:["처리장치로서 입력 16비트는 제어단어이다.","인코더로서 입력 16비트를 상태비트로 인코딩한다.","시프터로서 입력 16비트는 시프트 연산의 종류를 결정한다.","산술논리연산장치로서 입력 16비트는 산술논리연산의 종류를 결정한다."],
    answer:0,
    explanationBlocks:[
      {type:"heading",text:"㉰는 처리장치"},
      text("㉮는 제어주소 레지스터(CAR), ㉯는 제어기억장치의 구성, ㉰는 처리장치이다. 제어기억장치 ROM에서 1~16번 비트가 ㉱ 경로를 통해 처리장치로 전달된다."),
      table(["필드","역할","비트"],[["A","출발 레지스터","3"],["B","출발 레지스터","3"],["D","도착 레지스터","3"],["F","ALU 연산","4"],["H","시프트 연산","3"]]),
      {type:"important",text:"정답 ①. 16비트 전체는 처리장치 제어단어(3+3+3+4+3=16)이다."}
    ],
    optionExplanations:["정답. 처리장치는 16비트 제어단어에 따라 마이크로연산을 수행한다.","인코더가 아니라 처리장치이며 상태비트는 처리 결과로 생성된다.","시프트 연산은 H 필드가 지정한다. 16비트 전체가 시프트 제어용은 아니다.","ALU 연산은 F 필드가 지정한다. ALU는 처리장치의 일부이다."]
  },
  "ca-2019-2-pilot-19": {
    prompt:"그림에서 만일 MUX1에서 ㉮로 입력되는 데이터가 6비트이고 다른 것은 변동이 없다면 ㉯는 어떻게 바뀌는가?",
    answer:0,
    explanationBlocks:[
      {type:"heading",text:"㉯: 제어기억장치 ROM의 구성"},
      text("원본 그림에서 MUX1의 출력과 CAR 주소 폭은 7비트이고 ROM 마이크로명령어는 27비트이다. 주소 폭이 6비트로 바뀌면 주소 개수와 ADRS 필드 폭이 함께 감소한다. 다른 제어 필드의 폭은 유지한다."),
      table(["항목","기존","변경"],[["CAR 주소 폭","7비트","6비트"],["ROM 단어 수","128","64"],["제어단어","16비트","16비트"],["MUX1 선택","1비트","1비트"],["MUX2 선택","3비트","3비트"],["ADRS","7비트 (21~27번)","6비트 (21~26번)"],["마이크로명령어 폭","27비트","26비트"]]),
      {type:"formula",text:"2^6 = 64\n16 + 1 + 3 + 6 = 26\nROM = 64 × 26"},
      {type:"important",text:"정답 ①. 64워드 × 26비트."}
    ],
    optionExplanations:["정답. 2⁶=64개, 단어당 26비트.","기존 7비트 주소 구조이다.","256워드는 8비트 주소에서 가능하며 27비트는 기존 단어 폭이다.","256×28은 주소 폭이 8비트일 때의 구성이다."]
  },
  "ca-2019-2-pilot-20": {
    prompt:"그림에서 ㉮에 들어갈 내용으로 적절한 것은?",
    answer:2,
    explanationBlocks:[
      {type:"heading",text:"㉮: 제어주소 레지스터(CAR)"},
      text("MUX1에서 선택한 외부 시작 주소 또는 내부 분기 주소를 받아 제어기억장치 ROM에 주소를 제공하는 레지스터이다. MUX2는 조건에 따라 CAR 적재 또는 증가를 제어한다."),
      table(["구성요소","역할"],[["CAR","제어기억장치의 마이크로명령어 주소"],["PC","주기억장치의 다음 기계 명령어 주소"],["IR","인출한 기계 명령어"],["처리장치(㉰)","제어단어에 따른 데이터 처리"]]),
      {type:"important",text:"정답 ③ 제어주소 레지스터."}
    ],
    optionExplanations:["처리장치는 ㉰이다.","제어장치는 CAR, 제어기억장치, MUX 등을 포함하는 전체 제어 구조이다.","정답. CAR는 ROM에 접근할 마이크로명령어 주소를 보관한다.","ALU는 처리장치 내부의 산술논리연산장치이다."]
  }
};
// 2018 final exam, original PDF page 2. Correct the displayed data
// after decryption, without changing any private vault files.
const control2018 = {
  "ca-2018-2-11": {
    explanationBlocks:[
      {type:"heading",text:"제어단어의 16비트 구성"},
      table(["필드","비트","역할"],[["A","1~3 (3)","출발 레지스터"],["B","4~6 (3)","출발 레지스터"],["D","7~9 (3)","도착 레지스터"],["F","10~13 (4)","ALU 연산"],["H","14~16 (3)","시프트 연산"]]),
      {type:"formula",text:"3 + 3 + 3 + 4 + 3 = 16"},
      {type:"important",text:"정답 ④. H는 시프터 연산 선택 필드이다."}
    ]
  },
  "ca-2018-2-13": {
    options:["마이크로프로그램의 조건부 분기를 구현하는데 필요하다.","데이터를 비트단위로 이동시키는 시프트 연산을 수행한다.","산술논리연산을 수행한다.","제어장치에서 처리장치를 제어하기 위해 필요한 정보가 저장되는 장소이다."]
  },
  "ca-2018-2-15": {
    prompt:"위 그림에서 레지스터 세트에 40개의 레지스터가 있고, ㉰는 20개의 연산, ㉱는 12개의 연산을 수행한다고 가정했을 때 제어단어는 총 몇 비트가 되겠는가?",
    options:["24","25","27","28"],
    answer:2,
    explanationBlocks:[
      {type:"heading",text:"㉰는 ALU, ㉱는 시프터"},
      text("원본 시험지의 ALU 연산 수는 20개이다. A와 B는 40개 레지스터와 외부 입력을, D는 40개 레지스터와 도착 없음 선택을 구분한다. 각 41가지 선택에는 6비트가 필요하다."),
      table(["필드","선택 수","최소 비트"],[["A","40+1","6"],["B","40+1","6"],["D","40+1","6"],["F (㉰)","20","5"],["H (㉱)","12","4"]]),
      {type:"formula",text:"6 + 6 + 6 + 5 + 4 = 27비트"},
      {type:"important",text:"정답 ③. 27비트. 20개 ALU 연산은 4비트(16개)로 부족하므로 5비트가 필요하다."}
    ],
    optionExplanations:["24비트는 필요한 27비트보다 적다.","25비트도 A/B/D, F, H를 모두 표현하기에 부족하다.","정답. 18+5+4=27비트.","28비트는 필요한 최소 비트 수보다 크다."]
  },
  "ca-2018-2-18": {
    prompt:"그림에서 만일 MUX 1에서 ㉮로 입력되는 데이터가 7비트이고 다른 것은 변동이 없다면 ㉯는 어떻게 바뀌는가?",
    options:["64 × 26","128 × 27","256 × 28","512 × 28"],
    answer:1,
    explanationBlocks:[
      {type:"heading",text:"㉮는 CAR, ㉯는 제어기억장치 ROM 구성"},
      text("원본 그림에서 주소 폭은 6비트, 마이크로명령어 폭은 26비트이다. 주소 폭을 7비트로 늘리면 ROM 단어 수와 내부 분기 주소(ADRS)의 폭이 함께 변한다. 제어단어와 MUX 선택 필드는 그대로 유지한다."),
      table(["항목","기존","변경"],[["CAR 주소 폭","6비트","7비트"],["ROM 단어 수","64","128"],["처리장치 제어단어","16","16"],["MUX1","1","1"],["MUX2","3","3"],["ADRS","6 (21~26번)","7 (21~27번)"],["마이크로명령어 폭","26","27"]]),
      {type:"formula",text:"2^7 = 128\n16 + 1 + 3 + 7 = 27\nROM = 128 × 27"},
      {type:"important",text:"정답 ②. 128 × 27."}
    ],
    optionExplanations:["기존 6비트 주소 구성이다.","정답. 128워드, 단어당 27비트이다.","8비트 주소일 때의 구성이다.","512워드에는 9비트 주소가 필요하며 단어 폭도 29비트가 된다."]
  },
  "ca-2018-2-19": {
    prompt:"그림에서 ㉰에 관련된 내용으로 적절한 것은?",
    options:["처리장치로서 입력 16비트는 제어단어이다.","인코더로서 입력 16비트를 상태비트로 인코딩한다.","시프터로서 입력 16비트는 시프트 연산의 종류를 결정한다.","산술논리연산장치로서 입력 16비트는 산술논리연산의 종류를 결정한다."],
    answer:0,
    explanationBlocks:[
      {type:"heading",text:"㉰는 처리장치"},
      text("그림에서 ROM의 1~16번 비트가 ㉱ 경로로 처리장치(㉰)에 전달된다. 16비트 전체는 A/B/D/F/H 필드로 이루어진 제어단어이다. 처리 결과의 상태비트는 ㉲ 경로로 MUX2에 전달된다."),
      table(["필드","역할","비트"],[["A","출발 레지스터","3"],["B","출발 레지스터","3"],["D","도착 레지스터","3"],["F","ALU 연산","4"],["H","시프트 연산","3"]]),
      {type:"important",text:"정답 ①. ㉰는 처리장치이며 입력 16비트는 제어단어이다."}
    ],
    optionExplanations:["정답. 처리장치 전체를 제어하는 16비트이다.","인코더가 아니라 처리장치이다. 상태비트는 연산 결과를 반영한다.","시프터는 처리장치의 일부이며 H 필드로 제어한다.","ALU는 처리장치의 일부이며 F 필드로 제어한다."]
  },
  "ca-2018-2-20": {
    prompt:"그림에서 ㉮에 들어갈 내용으로 적절한 것은?",
    options:["처리장치","제어장치","제어주소 레지스터","산술논리연산장치"],
    answer:2,
    explanationBlocks:[
      {type:"heading",text:"㉮는 제어주소 레지스터(CAR)"},
      text("MUX1이 선택한 주소를 받아 제어기억장치 ROM의 마이크로명령어를 지정한다. MUX2는 조건에 따라 CAR를 적재하거나 증가시킨다."),
      table(["기호","역할"],[["㉮","CAR (제어주소 레지스터)"],["㉯","제어기억장치 ROM의 구성"],["㉰","처리장치"],["㉱","16비트 제어단어"],["㉲","상태비트"]]),
      {type:"important",text:"정답 ③. 제어주소 레지스터."}
    ],
    optionExplanations:["처리장치는 ㉰이다.","제어장치는 CAR, ROM, MUX 등을 포함하는 전체 구조이다.","정답. CAR는 마이크로명령어 주소를 저장한다.","ALU는 처리장치 내부의 연산장치이다."]
  },
  "ca-2018-2-21": {
    prompt:"다음과 같은 연산을 수행하려 할 때 그림에서 제어기억장치의 26개 비트에 대한 설명으로 잘못된 것은?",
    explanationBlocks:[
      {type:"heading",text:"26비트 마이크로명령어의 필드"},
      {type:"formula",text:"R4 ← 0\nif (S=1) then (CAR←37) else (CAR←CAR+1)"},
      table(["비트","역할"],[["1~16","R4←0 처리장치 제어"],["17","MUX1=0 (내부 주소 선택)"],["18~20","MUX2=110 (S=1 조건)"],["21~26","ADRS=37=100101₂"]]),
      {type:"important",text:"정답 ②. 내부 주소 37로 분기하므로 17번 비트는 0이어야 한다."}
    ],
    optionExplanations:["옳다. R4에 0을 저장하도록 처리장치를 제어한다.","잘못된 설명. 내부 ADRS를 선택하는 MUX1의 값은 0이다.","옳다. MUX2가 S=1인 조건을 선택한다.","옳다. 마지막 6비트는 분기 주소 37이다."]
  }
};
// Original 2017 final exam, page 2.
const fixes2017 = {
  "ca-2017-2-11": {
    "explanationBlocks": [
      {
        "type": "heading",
        "text": "제어단어 16비트 구성"
      },
      {
        "type": "table",
        "headers": [
          "필드",
          "비트",
          "역할"
        ],
        "rows": [
          [
            "A",
            "3",
            "출발 레지스터"
          ],
          [
            "B",
            "3",
            "출발 레지스터"
          ],
          [
            "D",
            "3",
            "도착 레지스터"
          ],
          [
            "F",
            "4",
            "ALU 연산"
          ],
          [
            "H",
            "3",
            "시프터 연산"
          ]
        ]
      },
      {
        "type": "formula",
        "text": "3+3+3+4+3=16"
      },
      {
        "type": "important",
        "text": "정답 ④. H는 상태값이 아니라 시프트 연산을 선택한다."
      }
    ],
    "optionExplanations": [
      "옳다. A와 B는 출발 레지스터를 선택한다.",
      "옳다. D는 도착 레지스터를 선택한다.",
      "옳다. F는 ALU 연산을 선택한다.",
      "부적절하다. H는 시프터 연산 선택 필드이다."
    ]
  },
  "ca-2017-2-12": {
    "explanationBlocks": [
      {
        "type": "heading",
        "text": "외부 입출력 예약 코드와 선택지 수"
      },
      {
        "type": "table",
        "headers": [
          "필드",
          "비트",
          "코드 수"
        ],
        "rows": [
          [
            "A",
            "3",
            "8 (외부 입력 포함)"
          ],
          [
            "B",
            "3",
            "8 (외부 입력 포함)"
          ],
          [
            "D",
            "3",
            "8 (외부 출력/도착 없음 포함)"
          ],
          [
            "F",
            "4",
            "16 ALU 코드"
          ],
          [
            "H",
            "3",
            "8 시프트 코드"
          ]
        ]
      },
      {
        "type": "text",
        "text": "A/B/D의 8개 코드에서 예약 코드 하나를 제외하면 내부 레지스터는 최대 7개이다."
      },
      {
        "type": "important",
        "text": "정답 ②. D는 외부 출력까지 고려하면 최대 7개 레지스터를 선택한다."
      }
    ],
    "optionExplanations": [
      "외부 입력 하나를 제외하면 최대 7개이다.",
      "정답. 8−1=7개이다.",
      "F는 4비트이지만 ALU 연산을 선택한다.",
      "H는 3비트이지만 상태값이 아니라 시프트 연산을 선택한다."
    ]
  },
  "ca-2017-2-14": {
    "prompt": "그림의 ㉯에 관한 설명으로 적절한 것은?",
    "explanationBlocks": [
      {
        "type": "heading",
        "text": "㉯는 상태 레지스터(Flag Register)"
      },
      {
        "type": "text",
        "text": "원본 그림에서 ㉮는 디코더, ㉯는 상태 레지스터, ㉰는 ALU, ㉱는 시프터이다."
      },
      {
        "type": "table",
        "headers": [
          "기호",
          "기능"
        ],
        "rows": [
          [
            "㉮",
            "도착 레지스터 선택"
          ],
          [
            "㉯",
            "상태비트 보관"
          ],
          [
            "㉰",
            "산술논리연산"
          ],
          [
            "㉱",
            "비트 이동"
          ]
        ]
      },
      {
        "type": "important",
        "text": "정답 ③. 상태비트를 보관하는 데 필요하다."
      }
    ],
    "optionExplanations": [
      "출발 레지스터 선택은 MUX A/B의 역할이다.",
      "도착 레지스터 선택은 ㉮ 디코더의 역할이다.",
      "정답. ㉯는 상태 레지스터이다.",
      "결과 비트 이동은 ㉱ 시프터의 역할이다."
    ]
  },
  "ca-2017-2-17": {
    "prompt": "그림에서 ㉲에 들어갈 내용으로 적절한 것은?",
    "explanationBlocks": [
      {
        "type": "heading",
        "text": "㉲는 상태비트"
      },
      {
        "type": "text",
        "text": "㉰ 처리장치에서 MUX2로 돌아오는 경로 ㉲는 C, Z, S, V 등의 상태비트이다. ROM에서 처리장치로 전달되는 ㉱는 16비트 제어단어이다."
      },
      {
        "type": "important",
        "text": "정답 ① 상태비트."
      }
    ],
    "optionExplanations": [
      "정답. 처리장치의 상태 정보이다.",
      "제어신호는 동작을 지시하는 신호이다.",
      "제어단어는 ㉱ 경로이다.",
      "선택비트는 MUX의 입력 선택을 제어한다."
    ]
  },
  "ca-2017-2-18": {
    "prompt": "그림에서 만일 MUX 1에서 ㉮로 입력되는 데이터가 8비트이고 다른 것은 변동이 없다면 ㉯는 어떻게 바뀌는가?",
    "explanationBlocks": [
      {
        "type": "heading",
        "text": "㉮ CAR 주소 폭과 ㉯ ROM 구성"
      },
      {
        "type": "text",
        "text": "기존 주소 폭 7비트, 마이크로명령어 폭 27비트에서 주소 폭을 8비트로 변경한다."
      },
      {
        "type": "table",
        "headers": [
          "항목",
          "기존",
          "변경"
        ],
        "rows": [
          [
            "주소 폭",
            "7",
            "8"
          ],
          [
            "ROM 단어 수",
            "128",
            "256"
          ],
          [
            "제어단어",
            "16",
            "16"
          ],
          [
            "MUX1",
            "1",
            "1"
          ],
          [
            "MUX2",
            "3",
            "3"
          ],
          [
            "ADRS",
            "7",
            "8"
          ],
          [
            "단어 폭",
            "27",
            "28"
          ]
        ]
      },
      {
        "type": "formula",
        "text": "2⁸=256\n16+1+3+8=28"
      },
      {
        "type": "important",
        "text": "정답 ③. 256 × 28."
      }
    ],
    "optionExplanations": [
      "6비트 주소의 구성이다.",
      "7비트 주소의 구성이다.",
      "정답. 256워드, 단어당 28비트이다.",
      "512워드는 9비트 주소가 필요하다."
    ]
  },
  "ca-2017-2-19": {
    "prompt": "그림에서 ㉮와 ㉰에 들어갈 내용으로 적절한 것은?",
    "explanationBlocks": [
      {
        "type": "heading",
        "text": "㉮ 제어주소 레지스터, ㉰ 처리장치"
      },
      {
        "type": "text",
        "text": "MUX1의 출력 주소를 받아 ROM에 전달하는 ㉮는 CAR(Control Address Register)이다. ROM의 1~16번 비트 제어단어를 받아 연산하는 ㉰는 처리장치이다."
      },
      {
        "type": "table",
        "headers": [
          "기호",
          "역할"
        ],
        "rows": [
          [
            "㉮",
            "제어주소 레지스터"
          ],
          [
            "㉯",
            "제어기억장치 ROM 구성"
          ],
          [
            "㉰",
            "처리장치"
          ],
          [
            "㉱",
            "제어단어"
          ],
          [
            "㉲",
            "상태비트"
          ]
        ]
      },
      {
        "type": "important",
        "text": "정답 ③ 제어주소 레지스터, 처리장치."
      }
    ],
    "optionExplanations": [
      "㉮는 처리장치가 아니라 CAR이다.",
      "시프터는 처리장치의 일부이다.",
      "정답. ㉮=CAR, ㉰=처리장치이다.",
      "ALU는 처리장치 내부 구성요소이며 ㉮의 주소 저장 기능과 다르다."
    ]
  }
};
export function repairPastBank(bank) {
  if(!bank || !Array.isArray(bank.questions)) return bank;
  const fixedMaterials={...bank.materials};
  for(const [id,blocks] of Object.entries(materials))
    if(Object.hasOwn(fixedMaterials,id)) fixedMaterials[id]={...fixedMaterials[id],blocks};
  const questions=bank.questions.map(q=>{
    if(q.source!=="past") return q;
    let next=Object.hasOwn(control2019,q.id)?{...q,...control2019[q.id]}:Object.hasOwn(control2018,q.id)?{...q,...control2018[q.id]}:Object.hasOwn(fixes2017,q.id)?{...q,...fixes2017[q.id]}:q;
    if(byQuestion.has(q.id)) next={...q,blocks:[...byQuestion.get(q.id),...(q.blocks??[]).filter(b=>b.type!=="image")]};
    if(q.id==="ca-2018-2-12"){
      next={...next,prompt:"위 처리장치 구조도에서 ㉯와 ㉱에 해당하는 것은 각각 무엇인가?",
        explanationBlocks:[
          {type:"heading",text:"데이터 경로에서 위치와 기능 확인"},
          text("㉮는 D 선택신호를 받아 레지스터 기록 위치를 고르는 디코더이다. ㉯는 ALU의 상태 정보를 보관하는 Flag Register, ㉰는 산술논리연산장치, ㉱는 결과를 이동시키는 Shifter이다."),
          table(["기호","연결","기능"],[["㉮","D → 레지스터 세트","Decoder"],["㉯","㉰ ↔ E","Flag Register"],["㉰","MUX A/B → F","ALU"],["㉱","㉰ → H → 출력","Shifter"]]),
          {type:"important",text:"㉯는 Flag Register, ㉱는 Shifter이다."}],
        optionExplanations:["정답. ㉯는 상태 레지스터, ㉱는 시프터이다.","Decoder는 ㉮, ALU는 ㉰이다.","시프터는 ㉱가 맞지만 Decoder는 ㉮이다.","㉯는 Flag Register이나 ㉱는 Multiplexer가 아닌 Shifter이다."]};
    }
    if(q.id==="ca-2018-2-02"){
      next={...next,explanationBlocks:[{type:"heading",text:"세 개의 명시된 레지스터와 논리 연산"},text("AND는 비트별 논리곱이며 R1, R2, R3는 명시적인 레지스터 오퍼랜드 세 개이다. 강의의 목적지 마지막 표기에서는 R3 ← R1 ∧ R2로 읽는다. ISA에 따라 목적지 표기 순서가 다를 수 있지만 다중 레지스터형 3주소 명령이라는 사실은 같다."),table(["주소 수","대표 구조"],[["0","스택"],["1","누산기"],["2·3","다중 레지스터"]]),{type:"important",text:"정답 ④ 다중 레지스터 구조."}],optionExplanations:["명시된 오퍼랜드가 3개이다.","AND는 전송이 아니라 논리연산이다.","누산기 하나를 암묵적으로 이용하는 형식이 아니다.","정답. 레지스터 세 개를 명시하는 다중 레지스터 구조이다."]};
    }
    return next;
  });
  return {...bank,questions,materials:fixedMaterials};
}

const NS="http://www.w3.org/2000/svg";
function node(tag,attrs={},label){
  const e=document.createElementNS(NS,tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
  if(label!==undefined)e.textContent=label;
  return e;
}
export function createExamDiagram(kind) {
  const dimensions={cpu:[360,210],bst:[340,190],tree:[340,202],gates:[340,160],erd:[360,220],graph:[240,180]};
  if(!Object.hasOwn(dimensions,kind))return null;
  const [w,h]=dimensions[kind];
  const svg=node("svg",{viewBox:`0 0 ${w} ${h}`,role:"img","aria-label":({cpu:"처리장치 블록도",bst:"이진 탐색 트리",tree:"이진트리",gates:"번호가 붙은 논리 게이트 네 가지",erd:"고객과 계좌의 개체 관계 다이어그램",graph:"정점 1부터 4까지의 무방향 그래프"})[kind],class:"exam-redrawn-diagram"});
  const line=(x1,y1,x2,y2)=>svg.append(node("line",{x1,y1,x2,y2,stroke:"currentColor","stroke-width":1.5}));
  const path=d=>svg.append(node("path",{d,fill:"none",stroke:"currentColor","stroke-width":1.6,"stroke-linecap":"round","stroke-linejoin":"round"}));
  const label=(x,y,s,size=12)=>svg.append(node("text",{x,y,"text-anchor":"middle","dominant-baseline":"middle","font-size":size,fill:"currentColor"},s));
  const circ=(x,y,r,s)=>{svg.append(node("circle",{cx:x,cy:y,r,fill:"var(--surface, #fff)",stroke:"currentColor","stroke-width":1.4}));if(s!==undefined)label(x,y,s)};
  const box=(x,y,width,height,s)=>{svg.append(node("rect",{x,y,width,height,rx:2,fill:"var(--surface, #fff)",stroke:"currentColor","stroke-width":1.4}));label(x+width/2,y+height/2,s)};
  const oval=(x,y,rx,ry,s)=>{svg.append(node("ellipse",{cx:x,cy:y,rx,ry,fill:"var(--surface, #fff)",stroke:"currentColor","stroke-width":1.3}));label(x,y,s,11)};
  const tree=(points,edges)=>{for(const [a,b] of edges){line(...points[a],...points[b]);}for(const [k,[x,y]] of Object.entries(points))circ(x,y,13,k);};
  if(kind==="bst"){
    tree({"35":[170,22],"30":[93,61],"55":[247,61],"15":[57,104],"44":[213,104],"88":[280,104],"7":[27,153],"22":[88,153],"40":[181,153]},[["35","30"],["35","55"],["30","15"],["15","7"],["15","22"],["55","44"],["55","88"],["44","40"]]);
  }else if(kind==="tree"){
    tree({A:[170,23],B:[93,64],C:[250,64],D:[55,108],E:[127,108],F:[215,108],G:[292,108],H:[25,158],I:[78,158],J:[109,158]},[["A","B"],["A","C"],["B","D"],["B","E"],["C","F"],["C","G"],["D","H"],["D","I"],["E","J"]]);
  }else if(kind==="graph"){
    tree({"1":[120,20],"2":[48,85],"4":[192,85],"3":[120,150]},[["1","2"],["1","4"],["2","3"],["3","4"]]);
  }else if(kind==="cpu"){
    box(37,17,100,30,"레지스터 세트");box(37,67,70,24,"㉮");box(37,106,70,24,"㉯");
    box(166,67,68,24,"MUX B");box(246,67,68,24,"MUX A");
    box(166,106,148,26,"㉰");box(166,148,148,26,"㉱");
    label(280,13,"입력데이터");path("M280 21 V52 H200 V67 M280 52 V67 M137 31 H264 V67 M183 31 V67");
    path("M72 47 V67 M200 91 V106 M280 91 V106 M240 132 V148 M240 174 V192 M240 184 H18 V31 H37 M107 118 H166");
    for(const [x1,y,x2,s,lx] of [[10,24,37,"C",10],[10,79,37,"D",10],[10,118,37,"E",10],[146,79,166,"B",142],[314,79,338,"A",347],[314,118,338,"F",347],[314,161,338,"H",347]]){line(x1,y,x2,y);label(lx,y-10,s,11);}
    label(240,203,"출력데이터");
  }else if(kind==="erd"){
    line(78,54,145,54);line(215,54,282,54);label(117,45,"1");label(249,45,"N");
    for(const [x,y] of [[31,119],[79,174],[136,201],[144,119]])line(78,65,x,y);
    line(180,74,180,145);line(282,65,252,119);line(282,65,326,119);
    box(54,43,48,23,"고객");box(258,43,48,23,"계좌");
    svg.append(node("polygon",{points:"145,54 180,34 215,54 180,74",fill:"var(--surface, #fff)",stroke:"currentColor","stroke-width":1.4}));label(180,54,"계좌 거래",10);
    oval(31,119,29,12,"고객 이름");oval(79,174,39,12,"주민등록번호");oval(136,201,36,12,"직장 주소");
    oval(144,119,29,12,"집 주소");oval(180,145,31,12,"거래일자");oval(252,119,31,12,"계좌번호");oval(326,119,24,12,"잔고");
  }else if(kind==="gates"){
    for(const [i,[x,y]] of [[15,10],[185,10],[15,85],[185,85]].entries()){
      label(x+7,y+8,String(i+1),11);
      line(x+31,y+20,x+48,y+20);line(x+31,y+42,x+48,y+42);
      label(x+25,y+20,"A",10);label(x+25,y+42,"B",10);
      if(i===0||i===2){path(`M${x+46} ${y+9} Q${x+83} ${y+8} ${x+106} ${y+31} Q${x+83} ${y+54} ${x+46} ${y+53} Q${x+67} ${y+31} ${x+46} ${y+9}`);if(i===0)path(`M${x+40} ${y+9} Q${x+61} ${y+31} ${x+40} ${y+53}`);}
      else {path(`M${x+48} ${y+9} H${x+78} A22 22 0 0 1 ${x+78} ${y+53} H${x+48} Z`);if(i===1)circ(x+104,y+31,4);}
      line(x+(i===1?108:i===3?100:106),y+31,x+128,y+31);label(x+135,y+31,"X",10);
    }
  }
  return svg;
}
