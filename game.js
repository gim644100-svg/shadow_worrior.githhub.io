(function () {
      "use strict";
      const canvas = document.getElementById("world");
      const ctx = canvas.getContext("2d");
      const state = {
        started: false, mode: "explore", hero: { x: 470, y: 310 }, className: "",
        hp: 100, maxHp: 100, energy: 40, maxEnergy: 40, xp: 0, level: 1,
        gold: 0, potions: 2, wins: 0, enemy: null, guarded: false
      };
      const classes = {
        "검객": { hp: 125, energy: 34, power: 18, skill: "강철 베기" },
        "그림자": { hp: 92, energy: 48, power: 14, skill: "잔영 난무" },
        "술사": { hp: 88, energy: 65, power: 13, skill: "월식 화염" },
        "수호자": { hp: 145, energy: 32, power: 15, skill: "수호의 일격" }
      };
      const enemies = [
        { name:"잿빛 망령", hp:48, power:9, xp:24, gold:12 },
        { name:"녹슨 수문장", hp:67, power:12, xp:34, gold:18 },
        { name:"밤의 추적자", hp:82, power:15, xp:45, gold:25 },
        { name:"봉인된 기사", hp:108, power:18, xp:58, gold:36 }
      ];
      const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

      function drawWorld() {
        const w = canvas.width, h = canvas.height;
        const sky = ctx.createLinearGradient(0,0,0,h);
        sky.addColorStop(0,"#202a3a"); sky.addColorStop(.58,"#343044"); sky.addColorStop(1,"#171c27");
        ctx.fillStyle = sky; ctx.fillRect(0,0,w,h);
        ctx.fillStyle="#d6b77c"; ctx.globalAlpha=.7; ctx.beginPath(); ctx.arc(760,118,36,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
        // Distant mountain silhouettes
        ctx.fillStyle="#252738"; ctx.beginPath(); ctx.moveTo(0,286); ctx.lineTo(140,126); ctx.lineTo(270,286); ctx.lineTo(420,151); ctx.lineTo(600,288); ctx.lineTo(760,145); ctx.lineTo(960,292); ctx.lineTo(960,420); ctx.lineTo(0,420); ctx.fill();
        ctx.fillStyle="#353344"; ctx.fillRect(102,211,748,247);
        ctx.fillStyle="#252b38"; ctx.fillRect(126,230,700,228);
        // Temple pillars and lintel
        ctx.fillStyle="#77706a"; ctx.fillRect(160,194,44,220); ctx.fillRect(756,194,44,220);
        ctx.fillStyle="#a39884"; ctx.fillRect(145,183,670,24); ctx.fillRect(170,207,23,190); ctx.fillRect(770,207,23,190);
        ctx.fillStyle="#625e61"; ctx.fillRect(178,215,7,176); ctx.fillRect(778,215,7,176);
        // Floor tiles
        ctx.fillStyle="#48404a"; ctx.fillRect(0,414,w,126);
        ctx.strokeStyle="#675961"; ctx.lineWidth=2;
        for(let x=0;x<w;x+=80){ctx.beginPath();ctx.moveTo(x,414);ctx.lineTo(x-25,h);ctx.stroke();}
        for(let y=445;y<h;y+=34){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
        // Portal
        const pulse = .5 + Math.sin(Date.now()/440)*.1;
        ctx.save(); ctx.shadowBlur=34; ctx.shadowColor="#8c68dc"; ctx.fillStyle="rgba(115,82,177,"+pulse+")";
        ctx.beginPath(); ctx.ellipse(480,394,61,23,0,0,Math.PI*2); ctx.fill();
        ctx.shadowBlur=22; ctx.fillStyle="#7653bd"; ctx.beginPath(); ctx.ellipse(480,389,39,13,0,0,Math.PI*2); ctx.fill(); ctx.restore();
        ctx.fillStyle="#c6a9ec"; ctx.font="bold 14px Segoe UI"; ctx.textAlign="center"; ctx.fillText("그림자 포털",480,444);
        // Torches
        [221,738].forEach((x,i)=>{ctx.fillStyle="#b78a5c";ctx.fillRect(x,263,7,46);ctx.fillStyle="#ffbd68";ctx.shadowBlur=20;ctx.shadowColor="#ff9d42";ctx.beginPath();ctx.arc(x+4,253+Math.sin(Date.now()/180+i)*2,9,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;});
        // Hero shadow and sprite
        const hx=state.hero.x, hy=state.hero.y;
        ctx.fillStyle="#12131c";ctx.beginPath();ctx.ellipse(hx,hy+18,18,7,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle="#202331";ctx.fillRect(hx-10,hy-19,20,30);
        ctx.fillStyle="#b9a2c6";ctx.fillRect(hx-8,hy-32,16,15);
        ctx.fillStyle="#151722";ctx.fillRect(hx-10,hy-26,20,5);
        ctx.fillStyle="#e0b376";ctx.fillRect(hx+2,hy-25,5,3);
        ctx.strokeStyle="#c7c9cf";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(hx+9,hy-7);ctx.lineTo(hx+22,hy-24);ctx.stroke();
        ctx.fillStyle="#ddc794";ctx.font="12px Segoe UI";ctx.textAlign="center";ctx.fillText(state.started?state.className:"전사",hx,hy-41);
        if(state.mode==="battle") {
          ctx.fillStyle="rgba(15,17,25,.55)";ctx.fillRect(0,0,w,h);
          ctx.fillStyle="#b7a3c4";ctx.fillRect(665,295,58,77);ctx.fillStyle="#5c4a6d";ctx.fillRect(657,284,74,25);
          ctx.fillStyle="#d7a47a";ctx.beginPath();ctx.arc(694,273,19,0,Math.PI*2);ctx.fill();
          ctx.fillStyle="#171822";ctx.fillRect(673,266,42,9);
          ctx.fillStyle="#c9bad2";ctx.font="bold 16px Segoe UI";ctx.textAlign="center";ctx.fillText(state.enemy ? state.enemy.name : "적",694,398);
        }
        requestAnimationFrame(drawWorld);
      }
      drawWorld();
      function log(text) {
        const feed=document.getElementById("feed"), p=document.createElement("p");
        p.textContent=text; feed.prepend(p);
        while(feed.children.length>8) feed.lastElementChild.remove();
      }
      function toast(text) {
        const el=document.getElementById("toast"); el.textContent=text; el.classList.add("show");
        clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove("show"),1900);
      }
      function updateHud() {
        const hpPct=state.maxHp?state.hp/state.maxHp*100:0, enPct=state.maxEnergy?state.energy/state.maxEnergy*100:0;
        document.getElementById("hpText").textContent=state.hp+" / "+state.maxHp;
        document.getElementById("energyText").textContent=state.energy+" / "+state.maxEnergy;
        document.getElementById("hpBar").style.width=hpPct+"%";
        document.getElementById("hpBar").style.background=hpPct<30?"var(--red)":"var(--mint)";
        document.getElementById("energyBar").style.width=enPct+"%";
        document.getElementById("classTag").textContent=state.className||"직업 미선택";
        document.getElementById("goldTag").textContent="금화 "+state.gold;
        document.getElementById("xpTag").textContent="경험치 "+state.xp;
        document.getElementById("levelChip").textContent="Lv. "+state.level+" · "+(state.className||"견습 전사");
      }
      function setModal(id, open) { document.getElementById(id).classList.toggle("open",open); }
      function startGame(name) {
        const c=classes[name]; state.started=true; state.className=name; state.maxHp=c.hp; state.hp=c.hp;
        state.maxEnergy=c.energy; state.energy=c.energy; setModal("startModal",false);
        log(name+"의 길을 선택했습니다. 포털에서 첫 전투를 시작하세요."); updateHud();
      }
      function beginBattle() {
        if(!state.started) { toast("먼저 전사 직업을 선택하세요."); return; }
        if(state.mode!=="explore") return;
        const e=enemies[Math.min(state.wins,enemies.length-1)];
        state.enemy={...e, currentHp:e.hp}; state.mode="battle"; state.guarded=false;
        document.getElementById("enemyName").textContent=e.name;
        document.getElementById("battleTitle").textContent=e.name+"와의 결투";
        document.getElementById("battleStatus").textContent="당신의 차례입니다.";
        updateEnemy(); setModal("battleModal",true);
        log(e.name+"이(가) 포털에서 모습을 드러냈습니다.");
      }
      function updateEnemy() {
        if(!state.enemy)return;
        document.getElementById("enemyHpText").textContent=state.enemy.currentHp+" / "+state.enemy.hp;
        document.getElementById("enemyHpBar").style.width=clamp(state.enemy.currentHp/state.enemy.hp*100,0,100)+"%";
      }
      function enemyTurn() {
        if(!state.enemy)return;
        const blocked=state.guarded?Math.ceil(state.enemy.power*.72):0;
        const hit=Math.max(2,state.enemy.power-blocked);
        state.guarded=false; state.hp=Math.max(0,state.hp-hit);
        document.getElementById("battleStatus").textContent=state.enemy.name+"의 반격! "+hit+" 피해를 입었습니다.";
        updateHud();
        if(state.hp<=0) {
          state.hp=Math.ceil(state.maxHp*.55); state.energy=Math.ceil(state.maxEnergy*.5);
          state.gold=Math.max(0,state.gold-5); state.mode="explore"; state.enemy=null;
          setModal("battleModal",false); updateHud(); log("기력을 되찾아 사원으로 물러났습니다. 금화 5개를 잃었습니다."); toast("사원에서 다시 일어났습니다."); return;
        }
        setTimeout(()=>{if(state.mode==="battle")document.getElementById("battleStatus").textContent="당신의 차례입니다.";},550);
      }
      function winBattle() {
        const e=state.enemy; state.wins++; state.xp+=e.xp; state.gold+=e.gold;
        state.energy=Math.min(state.maxEnergy,state.energy+7);
        state.mode="explore"; state.enemy=null; setModal("battleModal",false);
        log("승리! 경험치 "+e.xp+"과 금화 "+e.gold+"개를 획득했습니다."); toast("승리! 경험치와 금화를 얻었습니다.");
        const needed=state.level*50;
        if(state.xp>=needed) {
          state.xp-=needed; state.level++; state.maxHp+=12; state.maxEnergy+=5;
          state.hp=Math.min(state.maxHp,state.hp+22); state.energy=Math.min(state.maxEnergy,state.energy+12);
          log("레벨 업! Lv. "+state.level+"이 되어 생명력과 기력이 증가했습니다.");
        }
        updateHud();
      }
      function playerAction(action) {
        if(state.mode!=="battle"||!state.enemy)return;
        const c=classes[state.className]; let damage=0;
        if(action==="attack") damage=c.power+Math.floor(Math.random()*7);
        if(action==="skill") {
          const cost=state.className==="술사"?15:12;
          if(state.energy<cost){toast("기력이 부족합니다.");return;}
          state.energy-=cost; damage=c.power*2+Math.floor(Math.random()*9);
          document.getElementById("battleStatus").textContent=c.skill+" 발동!";
        }
        if(action==="potion") {
          if(state.potions<=0){toast("남은 물약이 없습니다.");return;}
          if(state.hp===state.maxHp){toast("생명력이 이미 가득합니다.");return;}
          state.potions--; state.hp=Math.min(state.maxHp,state.hp+42);
          document.getElementById("battleStatus").textContent="회복 물약을 사용했습니다. (남은 물약 "+state.potions+"개)";
          updateHud(); enemyTurn(); return;
        }
        if(action==="guard") {
          state.guarded=true; document.getElementById("battleStatus").textContent="방어 태세! 다음 반격의 피해가 줄어듭니다.";
          enemyTurn(); return;
        }
        state.enemy.currentHp=Math.max(0,state.enemy.currentHp-damage);
        updateEnemy(); updateHud();
        if(state.enemy.currentHp<=0){winBattle();return;}
        document.getElementById("battleStatus").textContent="적에게 "+damage+" 피해를 입혔습니다.";
        setTimeout(enemyTurn,450);
      }
      function interact() {
        if(state.mode==="battle") return;
        if(Math.hypot(state.hero.x-480,state.hero.y-390)<120) beginBattle();
        else { toast("가운데 보라색 포털 가까이 이동하세요."); }
      }
      document.querySelectorAll(".class-choice").forEach(button=>button.addEventListener("click",()=>startGame(button.dataset.class)));
      document.querySelectorAll(".battle-action").forEach(button=>button.addEventListener("click",()=>playerAction(button.dataset.action)));
      document.getElementById("interactBtn").addEventListener("click",interact);
      document.getElementById("restBtn").addEventListener("click",()=>{
        if(!state.started){toast("먼저 직업을 선택하세요.");return;}
        state.hp=state.maxHp;state.energy=state.maxEnergy;updateHud();log("사원에서 휴식해 생명력과 기력을 모두 회복했습니다.");toast("완전히 회복했습니다.");
      });
      document.getElementById("resetBtn").addEventListener("click",()=>{
        state.started=false;state.mode="explore";state.hero={x:470,y:310};state.className="";
        state.hp=100;state.maxHp=100;state.energy=40;state.maxEnergy=40;state.xp=0;state.level=1;state.gold=0;state.potions=2;state.wins=0;state.enemy=null;
        document.getElementById("feed").innerHTML="<p>먼 옛날의 사원이 당신을 기다립니다.</p>";
        setModal("battleModal",false);setModal("startModal",true);updateHud();
      });
      window.addEventListener("keydown",event=>{
        const key=event.key.toLowerCase();
        if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(key))event.preventDefault();
        if(key===" "){interact();return;}
        if(!state.started||state.mode!=="explore")return;
        const step=18;
        if(key==="arrowup"||key==="w")state.hero.y=clamp(state.hero.y-step,280,407);
        if(key==="arrowdown"||key==="s")state.hero.y=clamp(state.hero.y+step,280,407);
        if(key==="arrowleft"||key==="a")state.hero.x=clamp(state.hero.x-step,220,740);
        if(key==="arrowright"||key==="d")state.hero.x=clamp(state.hero.x+step,220,740);
      });
      updateHud();
    })();
