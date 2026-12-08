const S=(p)=>`<svg class="ico" viewBox="0 0 24 24">${p}</svg>`;
const I={zap:'<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',plus:'<path d="M5 12h14"/><path d="M12 5v14"/>',
msg:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',user:'<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
cal:'<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
pin:'<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'};
const zapDark=`<svg viewBox="0 0 24 24" style="fill:none;stroke:#161616;stroke-width:2.4;stroke-linejoin:round">${I.zap}</svg>`;
const $=id=>document.getElementById(id);
let INIT='S';
const nav=(on)=>`<div class="nav"><div class="tab ${on=='s'?'on':''}" style="left:33px">${S(I.search)}Search</div><div class="tab post" style="left:243px">${S(I.plus)}Post</div>
 <div class="tab ${on=='m'?'on':''}" style="left:452px">${S(I.msg)}Messages</div><div class="tab ${on=='p'?'on':''}" style="left:661px">${S(I.user)}Profile</div></div>`;
const phone=(id,body,on,style='')=>`<div class="phone" id="${id}" style="${style}"><div class="ph-h"><div class="logo"><img src="logo_final_dark_lime.svg" alt="" style="display:block;width:100%;height:100%"></div><div class="brand">TEAMUP</div><div class="av">${INIT}</div></div><div class="body">${body}</div>${nav(on)}</div>`;
const chips=(pre,arr,sel=[])=>`<div class="chips" style="flex-wrap:wrap;row-gap:12px">${arr.map((c,i)=>`<div class="chip ${sel.includes(i)?'sel':''}" id="${pre}${i}">${c}</div>`).join('')}</div>`;
const card=(id,l,n,tags,sub,hl)=>`<div class="ac" id="${id}" ${hl?'style="border-color:#b6f23a;box-shadow:0 0 0 3px rgba(182,242,58,.45)"':''}><div class="sq">${l}</div><div style="flex:1;min-width:0"><div class="nm">${n}</div><div>${tags.map(x=>`<span class="tg">${x}</span>`).join('')}</div><div class="sb">${sub}</div></div><div class="mbtn" id="${id}m">MESSAGE</div></div>`;
const msgBar=`<div style="position:absolute;left:39px;right:39px;bottom:20px;height:64px;border:2px solid #e2e2dc;background:#fff;border-radius:32px;display:flex;align-items:center;padding-left:24px;font-size:21px;color:#999">Write a message...<div style="position:absolute;right:10px;width:44px;height:44px;border-radius:50%;background:#b6f23a"></div></div>`;
const thread=(who,sub,items)=>`<div style="height:24px"></div><div style="display:flex;gap:14px;align-items:center"><div class="av" style="position:static;width:50px;height:50px">${who[0]}</div><div><div style="font-size:23px;font-weight:700">${who}</div><div style="font-size:17px;color:#777">${sub}</div></div></div>`+
 items.map((m,i)=>`<div id="b${i+1}" style="margin-top:${i?22:28}px;${m[0]=='YOU'?'text-align:right':''}"><div class="mlbl">${m[0]}</div><div class="bub ${m[0]=='YOU'?'me':'them'}">${m[1]}</div></div>`).join('');
