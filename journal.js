(function () {
      const groups=[
        {id:"plan",title:"기획 · 방향 설정",nodes:[
          {id:"concept",title:"핵심 콘셉트 정리",tags:["기획","세계관"],status:"done",summary:"원작의 분위기와 장르적 특징을 참고하되, 독립적인 사원·전사·적을 가진 짧은 판타지 RPG로 범위를 정했습니다.",work:["게임 이름을 '어둠의 전사'로 설정","탐험 후 포털에서 차례로 싸우는 핵심 루프 선정","HTML·CSS·JavaScript를 역할별 파일로 분리해 실행하도록 결정"],verify:"인터넷 연결 없이 HTML 파일을 열어 시작 화면과 게임을 확인할 수 있습니다."},
          {id:"scope",title:"첫 플레이 범위 결정",tags:["기획","게임루프"],status:"done",summary:"첫 버전은 한 장소, 네 직업, 반복 가능한 전투와 간단한 성장에 집중합니다.",work:["사원 탐험 → 포털 진입 → 턴제 전투 → 보상 획득","물약·방어·기술을 포함해 선택지를 구분","패배 시 사원으로 돌아오고 재도전 가능"],verify:"초기 플레이로 전체 루프를 한 번 완료할 수 있습니다."}
        ]},
        {id:"play",title:"게임 플레이 구현",nodes:[
          {id:"world",title:"사원 탐험과 조작",tags:["탐험","조작"],status:"done",summary:"캔버스에 직접 그린 황혼의 사원을 만들고 키보드로 전사를 움직이게 했습니다.",work:["방향키와 WASD 이동 지원","Space 또는 버튼으로 포털 상호작용","포털 근처에서만 전투 진입 허용"],verify:"직업 선택 후 포털 쪽으로 이동해 Space를 누릅니다."},
          {id:"combat",title:"차례 기반 전투",tags:["전투","게임루프"],status:"done",summary:"플레이어 행동 다음 적이 반격하는 턴제 전투를 구현했습니다.",work:["기본 공격과 직업 기술의 피해량 차등화","기력 소모, 방어 피해 감소, 물약 회복 처리","적 체력 표시와 패배 후 복귀 처리"],verify:"전투에서 공격·기술·물약·방어 버튼을 각각 사용해 봅니다."},
          {id:"growth",title:"직업과 성장 보상",tags:["성장","전투"],status:"done",summary:"네 직업의 체력·기력·공격 특성을 다르게 두고 경험치와 레벨 업을 연결했습니다.",work:["검객·그림자·술사·수호자 시작 능력치 구분","전투 승리 시 경험치와 금화 획득","레벨 업 시 최대 생명력·기력과 회복량 증가"],verify:"승리를 반복하면 레벨과 능력치 변화가 표시됩니다."}
        ]},
        {id:"record",title:"작업 시각화 & UX",nodes:[
          {id:"tree",title:"키워드 작업 트리",tags:["시각화","기록"],status:"done",summary:"계획과 실제 작업을 계층형 노드로 정리해 이 화면에서 탐색할 수 있게 했습니다.",work:["기획·게임 플레이·시각화 영역으로 작업 분류","키워드 필터와 노드 선택 상세 패널 구현","노드마다 요약·작업 내용·확인 방법 기록"],verify:"상단 탭에서 작업 트리로 이동하고 키워드 및 노드를 눌러 봅니다."},
          {id:"polish",title:"반응형 화면과 사용성",tags:["시각화","접근성"],status:"done",summary:"작은 화면에서도 플레이 영역과 작업 트리를 읽을 수 있도록 반응형 스타일을 적용했습니다.",work:["모바일 너비에서 정보 패널을 세로 배치","키보드 조작 안내와 상태 메시지 제공","외부 라이브러리·이미지 없이 자체 렌더링"],verify:"브라우저 창을 좁혀 레이아웃과 버튼 사용을 확인합니다."},
          {id:"next",title:"다음 확장 아이디어",tags:["다음 단계","기획"],status:"planned",summary:"현재 데모의 다음 단계로 확장할 수 있는 아이디어입니다. 아직 구현하지 않았습니다.",work:["장비·상점·저장 기능 추가","포털 층별 적과 보스 패턴 추가","효과음과 전투 연출 강화"],verify:"향후 구현 시 각 기능을 별도 노드로 나누고 테스트 결과를 기록합니다."}
        ]}
      ];
      let activeFilter="전체", selectedNode=null;
      const tags=["전체",...new Set(groups.flatMap(g=>g.nodes.flatMap(n=>n.tags)))];
      const filters=document.getElementById("filters"), tree=document.getElementById("tree");
      tags.forEach(tag=>{
        const b=document.createElement("button");b.className="filter"+(tag==="전체"?" active":"");b.textContent=tag;b.dataset.tag=tag;
        b.addEventListener("click",()=>{activeFilter=tag;filters.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderTree();});
        filters.appendChild(b);
      });
      function renderTree() {
        tree.innerHTML="";
        groups.forEach(group=>{
          const visible=group.nodes.filter(n=>activeFilter==="전체"||n.tags.includes(activeFilter));
          if(!visible.length)return;
          const branch=document.createElement("div");branch.className="branch";
          const title=document.createElement("div");title.className="branch-title";title.textContent=group.title;branch.appendChild(title);
          const list=document.createElement("div");list.className="node-list";
          visible.forEach(node=>{
            const button=document.createElement("button");button.className="node "+(node.status==="done"?"done":"")+(selectedNode===node.id?" selected":"");
            button.textContent=node.title;button.setAttribute("aria-label",node.title+" 상세 보기");
            button.addEventListener("click",()=>{selectedNode=node.id;renderTree();showDetail(node);});
            list.appendChild(button);
          });
          branch.appendChild(list);tree.appendChild(branch);
        });
      }
      function showDetail(node) {
        const detail=document.getElementById("detail");
        detail.innerHTML="";
        const eyebrow=document.createElement("div");eyebrow.className="eyebrow";eyebrow.textContent=node.status==="done"?"완료한 작업":"다음 단계";detail.appendChild(eyebrow);
        const title=document.createElement("h3");title.textContent=node.title;detail.appendChild(title);
        const summary=document.createElement("p");summary.textContent=node.summary;detail.appendChild(summary);
        node.tags.forEach(tag=>{const el=document.createElement("span");el.className="tag";el.textContent="# "+tag;detail.appendChild(el);});
        const sub=document.createElement("h4");sub.textContent="기록한 내용";sub.style.margin="17px 0 5px";detail.appendChild(sub);
        const ul=document.createElement("ul");node.work.forEach(text=>{const li=document.createElement("li");li.textContent=text;ul.appendChild(li);});detail.appendChild(ul);
        const how=document.createElement("p");how.innerHTML="<strong>확인 방법</strong>";detail.appendChild(how);
        const test=document.createElement("p");test.textContent=node.verify;detail.appendChild(test);
      }
      renderTree();
      document.querySelectorAll(".tab").forEach(tab=>tab.addEventListener("click",()=>{
        document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t===tab));
        document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===tab.dataset.view));
      }));
    })();
