const P=new URLSearchParams(location.search);const REEL=P.get('reel');
const cl=x=>Math.max(0,Math.min(1,x)),eo=x=>1-Math.pow(1-cl(x),3),eio=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const prog=(t,r)=>r?cl((t-r[0])/(r[1]-r[0])):0;
function ripple(el,t,t0){const old=el.querySelector(':scope>.rip');if(old)old.remove();const d=t-t0;if(d<-0.08||d>0.42)return;
 const r=document.createElement('div');r.className='rip';const p=cl((d+0.08)/0.2);const f=d>0.22?1-cl((d-0.22)/0.2):1;r.style.transform=`scale(${0.5+0.5*eo(p)})`;r.style.opacity=f*eo(p);el.appendChild(r);}
function field(el,txt,ph,foc,extra=''){el.className='inp'+(txt?'':' ph')+(foc?' foc':'');el.innerHTML=(txt||ph)+(foc?'<span class="caret"></span>':'')+extra;}
const typed=(s,t,r)=>s.slice(0,Math.round(prog(t,r)*s.length));
const hdr=(id,k,t)=>`<div class="hdr" id="${id}"><div class="kick">${k}</div><div class="t">${t}</div></div>`;
const hook=(k,lines,top=690)=>`<div class="scene" id="sHook"><div class="hook" style="top:${top}px"><div class="kick">${k}</div><div class="t" style="font-size:186px;line-height:157px;margin-top:14px">${lines.join('<br>')}</div></div></div>`;
// shared end card (identical to reel_missing_teammate / reel_pass_on_spot)
const endc=`<div class="scene" id="sEnd"><div id="endg" style="position:absolute;left:0;right:0;top:700px;text-align:center">
<div style="display:flex;align-items:center;justify-content:center;gap:16px"><img src="logo_final.svg" alt="" style="display:block;width:150px;height:150px">
<div style="font-family:Bebas;font-size:152px;line-height:130px;padding-top:12px">TEAMUP</div></div>
<div style="font-size:36px;font-weight:500;color:#eee;margin-top:42px">Find teammates. Pass on tickets. Join a team.</div>
<div style="display:inline-block;margin-top:30px;background:#b6f23a;color:#111;border-radius:43px;height:86px;line-height:86px;padding:0 43px;font-size:45px;font-weight:800">teamupsport.com</div>
<div style="font-size:31px;font-weight:700;margin-top:44px">Built by athletes, for athletes</div></div></div>`;
function scn(id,t,r,ph,hd){const i=eo(prog(t,[r[0],r[1]])),o=r[2]?prog(t,[r[2],r[3]]):0;$(id).style.opacity=i*(1-o);
 if(ph)$(ph).style.transform=`translateY(${260*(1-i)}px)`;if(hd)$(hd).style.transform=`translateY(${30*(1-i)-30*eio(o)}px)`;}
function fadeIn(id,t,r,dy=16){const p=eo(prog(t,r));$(id).style.opacity=p;$(id).style.transform=`translateY(${dy*(1-p)}px)`;}
let DUR,render,h='';
if(REEL=='solo'){INIT='S';DUR=12.8;
 h+=hook('Looking for a team',['READY TO','COMPETE BUT','NO TICKET?','<span class=lime>GET FOUND</span>','<span class=lime>BY TEAMS.</span>'],540);
 const prof=`<div class="inner" id="form"><div style="height:30px"></div><div class="lbl" style="color:#7fb21e;font-weight:800">Profile</div><div class="ttl" style="margin-top:-4px">EDIT PROFILE</div><div style="height:22px"></div>
 <div class="panel" id="tgl" style="padding:22px 22px 22px;display:flex;gap:18px;align-items:center"><div style="flex:1"><div style="font-size:24px;font-weight:700">Show me in Find athletes</div><div style="font-size:19px;color:#666;margin-top:4px;line-height:25px">Teams looking for teammates can find you and message you.</div></div><div class="sw" id="sw"><div class="k"></div></div></div>
 <div style="height:28px"></div><div class="grp"><div class="lbl">Competitions</div>${chips('cc',['HYROX','TURF GAMES','ATHX','DEKA'])}</div>
 <div class="grp"><div class="lbl">Level</div>${chips('cl',['BEGINNER','INTERMEDIATE','ADVANCED','ELITE'])}</div>
 <div class="grp"><div class="lbl">Strengths</div>${chips('cs',['RUNNING','SLED WORK','SKIERG','WALL BALLS','ROWING'])}</div>
 <div class="grp"><div class="lbl">City</div><div class="inp">UK · London</div></div>
 <div class="pbtn" id="save">SAVE PROFILE</div></div>`;
 h+=`<div class="scene" id="s2">${hdr('h2','Profile · Find athletes','SWITCH ON <span class=lime>GET FOUND.</span>')}${phone('p2',prof,'p')}</div>`;
 const srch=`<div class="inner"><div style="height:30px"></div><div class="lbl" style="color:#7fb21e;font-weight:800">Search</div><div class="ttl" style="margin-top:-4px">FIND ATHLETES</div><div style="height:16px"></div>
 <div class="tabs"><div>COMPETITIONS</div><div class="sel">ATHLETES</div></div>
 <div class="cnt">4 ATHLETES · OPTED IN TO BE FOUND</div>
 <div id="mine">${card('cS','S','SAM · 28',['HYROX','ATHX'],'London · Intermediate · Strengths: Running, Sled work',true)}</div>
 <div id="others">${card('cE','E','EMMA · 31',['HYROX','HYROX OPEN'],'London · Intermediate · Strengths: SkiErg, Rowing')}${card('cC','C','CHRIS · 29',['TURF GAMES'],'Surrey · Advanced · Strengths: Wall balls')}${card('cJ','J','JORDAN · 27',['DEKA'],'London · Beginner · Strengths: Rowing')}</div></div>`;
 h+=`<div class="scene" id="s3">${hdr('h3','Search · Athletes','TEAMS <span class=lime>SEE YOU.</span>')}${phone('p3',srch,'s')}</div>`;
 const th=thread('Riley','Team captain · ATHX London',[['RILEY',"Hi Sam! Saw your profile. Our team needs one more for ATHX London on comp day. Keen?"],['YOU',"Yes! I'm in. Let's team up."],['RILEY','Amazing. Training Saturday?']]);
 const notif=`<div class="notif" id="notif" style="left:39px;right:39px;top:24px"><div style="display:flex;align-items:center;gap:12px"><div class="logo" style="position:static;width:36px;height:36px"><img src="logo_final_dark_lime.svg" alt="" style="display:block;width:100%;height:100%"></div><div style="font-family:Bebas;font-size:34px;line-height:34px">TEAMUP</div><div style="margin-left:auto;font-size:15px;color:#999">now</div></div>
 <div class="ttl" style="font-size:52px;line-height:50px;margin-top:14px">A TEAM MESSAGED YOU</div><div style="border-left:4px solid #b6f23a;padding-left:12px;margin-top:10px;font-size:19px;color:#555">Riley: "Our team needs one more for ATHX London..."</div></div>`;
 h+=`<div class="scene" id="s4">${hdr('h4','Messages','A TEAM <span class=lime>REACHES OUT.</span>')}${phone('p4',`<div class="inner" id="thr">${th}</div>${msgBar}${notif}`,'m')}</div>`;
 h+=endc;
 render=function(t){
  const hi=eo(t/0.2),ho=prog(t,[2.2,2.6]);$('sHook').style.opacity=hi*(1-ho);$('sHook').style.transform=`translateY(${-40*eio(ho)}px)`;
  scn('s2',t,[2.35,2.9,6.0,6.35],'p2','h2');
  const on=t>=3.25;ripple($('sw'),t,3.2);const kp=eo(prog(t,[3.2,3.4]));$('sw').style.background=kp>0.5?'#b6f23a':'#d6d6d0';$('sw').firstElementChild.style.left=(4+38*kp)+'px';
  $('tgl').style.borderColor=on?'#b6f23a':'#e8e8e3';
  [['cc0',3.75],['cc2',4.0],['cl1',4.4],['cs0',4.95],['cs1',5.15]].forEach(([id,tt])=>{$(id).classList.toggle('sel',t>=tt+0.05);ripple($(id),t,tt);});
  $('save').firstChild.nodeValue=t>=5.75?'SAVED ✓':'SAVE PROFILE';ripple($('save'),t,5.65);
  $('form').style.transform=`translateY(${-230*eio(prog(t,[4.5,4.85]))-180*eio(prog(t,[5.25,5.5]))}px)`;
  scn('s3',t,[6.05,6.55,8.6,8.95],'p3','h3');
  const mp=eo(prog(t,[6.75,7.15]));$('mine').style.opacity=mp;$('mine').style.transform=`translateY(${-30*(1-mp)}px) scale(${0.96+0.04*mp})`;$('others').style.transform=`translateY(${-166*(1-mp)}px)`;
  ripple($('cSm'),t,7.9);
  scn('s4',t,[8.65,9.1,10.9,11.2],'p4','h4');
  const np=eo(prog(t,[9.1,9.35]))*(1-prog(t,[9.75,9.95]));$('notif').style.opacity=np;$('notif').style.transform=`translateY(${-160*(1-eo(prog(t,[9.1,9.35])))}px)`;
  fadeIn('b1',t,[9.8,10.0]);fadeIn('b2',t,[10.25,10.42]);fadeIn('b3',t,[10.6,10.78]);
  const ei=eo(prog(t,[11.0,11.4]));$('sEnd').style.opacity=ei;$('endg').style.transform=`scale(${0.96+0.04*ei})`;};
}
if(REEL=='teamb'){INIT='R';DUR=12.6;
 h+=hook('Team with a ticket',['TEAM MISSING','AN ATHLETE?','<span class=lime>FIND ONE</span>','<span class=lime>IN SECONDS.</span>']);
 const srch=`<div class="inner" id="form"><div style="height:30px"></div><div class="lbl" style="color:#7fb21e;font-weight:800">Search</div><div class="ttl" style="margin-top:-4px">FIND ATHLETES</div><div style="height:16px"></div>
 <div class="tabs"><div id="tc">COMPETITIONS</div><div id="ta">ATHLETES</div></div><div style="height:20px"></div>
 <div class="panel"><div class="row2 grp" style="margin-bottom:22px"><div><div class="lbl">Competition</div><div class="inp" id="icomp"></div></div><div><div class="lbl">Event</div><div class="inp" id="iev"></div></div></div>
 <div class="grp" style="margin-bottom:22px"><div class="lbl">Level</div>${chips('cl',['BEGINNER','INTERMEDIATE','ADVANCED','ELITE'])}</div>
 <div class="grp" style="margin-bottom:22px"><div class="lbl">Category</div>${chips('ck',["WOMEN'S","MEN'S",'MIXED'])}</div></div>
 <div class="cnt" id="cnt">ATHLETES</div>
 ${card('cE','E','EMMA · 31',['ATHX','ATHX LONDON'],"London · Intermediate · Women's · Strengths: Running")}${card('cP','P','PRIYA · 27',['ATHX','HYROX'],"London · Intermediate · Women's · Strengths: Rowing")}${card('cK','K','KATE · 29',['ATHX'],"Kent · Intermediate · Women's · Strengths: Sled work")}</div>`;
 h+=`<div class="scene" id="s2">${hdr('h2','Search · Athletes','FILTER BY <span class=lime>COMPETITION.</span>')}${phone('p2',srch,'s')}</div>`;
 const th=thread('Emma',"ATHX London · Intermediate · Women's",[['YOU','Hi Emma! Our team has a spot for ATHX London on comp day, 23 Jan. Want to join?'],['EMMA',"Yes! I'm in. Let's train this week."]]);
 h+=`<div class="scene" id="s3">${hdr('h3','Messages','MESSAGE AND <span class=lime>TEAM UP.</span>')}${phone('p3',`<div class="inner">${th}</div>${msgBar}`,'m')}</div>`;
 h+=endc;
 render=function(t){
  const hi=eo(t/0.2),ho=prog(t,[2.2,2.6]);$('sHook').style.opacity=hi*(1-ho);$('sHook').style.transform=`translateY(${-40*eio(ho)}px)`;
  scn('s2',t,[2.35,2.9,8.0,8.35],'p2','h2');
  $('ta').className=t>=3.0?'sel':'';$('tc').className='';ripple($('ta'),t,2.95);
  field($('icomp'),t>=3.3?typed('ATHX',t,[3.35,3.6]):'','Any competition',t>=3.25&&t<3.85);
  field($('iev'),t>=3.9?typed('ATHX London · 23 Jan',t,[3.95,4.5]):'','Any event',t>=3.85&&t<4.7);
  [['cl1',4.8],['ck0',5.3]].forEach(([id,tt])=>{$(id).classList.toggle('sel',t>=tt+0.05);ripple($(id),t,tt);});
  const n=t<3.65?24:t<4.55?9:t<4.85?6:t<5.35?4:3;$('cnt').textContent=`${n} ATHLETE${n>1?'S':''} · OPTED IN TO BE FOUND`;
  $('form').style.transform=`translateY(${-560*eio(prog(t,[5.75,6.3]))}px)`;
  ripple($('cEm'),t,7.3);$('cEm').style.background=t>=7.3&&t<7.6?'#9fd82a':'#b6f23a';
  scn('s3',t,[8.05,8.5,10.55,10.85],'p3','h3');
  fadeIn('b1',t,[8.6,8.8]);fadeIn('b2',t,[9.45,9.65]);
  const ei=eo(prog(t,[10.65,11.05]));$('sEnd').style.opacity=ei;$('endg').style.transform=`scale(${0.96+0.04*ei})`;};
}
if(REEL=='solo'&&P.get('v')=='4'){const base=render;const H=[[2.1,0.4],[5.9,0.25],[8.5,0.1],[10.05,0.1],[10.85,0.15]];
 render=function(t){let o=t;for(const [at,d] of H){if(o<at)break;if(o<at+d){o=at;break;}o-=d;}return base(o);};DUR=DUR+1.0;}
document.getElementById('root').innerHTML=h;window.render=render;window.DUR=DUR;
