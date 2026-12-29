const D=window.MD_DATA,G={},P={};D.gifts.forEach(g=>G[g.id]=g);D.packs.forEach(p=>P[p.id]=p);
// extreme completion rewards / hidden bosses, derived from Giftchoose `special` tags
const norm=s=>String(s||'').replace(/\s+/g,'');
const XP=D.packs.filter(p=>p.floors.some(f=>f.modeIdx===3));
const REWARD={},REWARD_OF={},HIDDEN=[];
D.gifts.forEach(g=>{const sp=String(g.special||'');let m;
 if((m=sp.match(/^极限模式节点-(.+)$/))){const p=XP.find(p=>norm(p.name)===norm(m[1]));if(p){REWARD[p.id]=g;REWARD_OF[g.id]=p}}
 else if((m=sp.match(/^隐藏节点-(.+)$/)))HIDDEN.push({boss:m[1],g})});
const srcLabel=g=>REWARD_OF[g.id]?`11-15F 通关奖励：${REWARD_OF[g.id].name}`:(HIDDEN.find(h=>h.g===g)?`隐藏 Boss：${HIDDEN.find(h=>h.g===g).boss}`:(g.special||''));
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ROMAN=['0','I','II','III','IV','V','VI'];const MODES=['普通','困难'];const MODE_FULL=['普通','困难','困难 6-10F（原平行叠加）','困难 11-15F（原极限）'];
const fTag=f=>f.modeIdx===2?'困难 6-10F':f.modeIdx===3?'困难 11-15F':`${f.mode} ${f.floors.join('、')}F`;
const img=(src,alt)=>src?`<img loading="lazy" src="${src}" alt="${esc(alt)}" onerror="this.outerHTML='<div class=ph>无图</div>'">`:`<div class="ph">无图</div>`;
const KW_FILES={'烧伤':'assets/keywords/烧伤.png','流血':'assets/keywords/流血.png','震颤':'assets/keywords/震颤.png','破裂':'assets/keywords/破裂.png','呼吸法':'assets/keywords/呼吸法.png','沉沦':'assets/keywords/沉沦.png','充能':'assets/keywords/充能.png','斩击':'assets/keywords/斩击.png','突刺':'assets/keywords/突刺.png','打击':'assets/keywords/打击.png','泛用':'assets/keywords/泛用.svg','暂无分类':'assets/keywords/暂无分类.svg','未录入':'assets/keywords/未录入.svg'};
const kwKey=k=>{k=String(k||'').trim();return k||'未录入'};
const kwIcon=(k,sz='')=>{const key=kwKey(k),src=KW_FILES[key]||KW_FILES['未录入'];return `<img class="kwi${sz?' '+sz:''}" src="${src}" alt="${esc(key)}" title="${esc(key)}" loading="lazy" onerror="this.style.visibility='hidden'">`};
const kwTag=k=>{const key=kwKey(k);return `<span class="tag kw">${kwIcon(key,'sm')}${esc(key)}</span>`};
const NEW='<span class="newb">NEW</span>',newB=x=>x&&x.isNew?NEW:'',chgB=g=>g&&g.changed?`<span class="chgb" title="${esc(g.changed.join('；'))}">本季调整</span>`:'';
const gIcon=g=>`<div class="gi">${img(g.img,g.name)}${kwIcon(g.keyword,'sm')}</div>`;
const tierTxt=t=>t?`<span class="tier">${ROMAN[t]||t}级</span>`:'<span class="tier">剧情</span>';
function packFloors(p){return p.floors.map(fTag).join('；')||'未录入'}
function packCard(p,hit){const ex=p.exclusive.map(id=>G[id]).filter(Boolean);const H=hit&&new Set(hit.map(g=>g.id));const rw=REWARD[p.id];
 return `<div class="pc" onclick="showPack(${p.id})"><div class="ban" style="${p.img?`background-image:url('${p.img}')`:''}">${p.img?'':'<div class=ph>无卡包图</div>'}</div>
 <div class="nm">${esc(p.name)}${newB(p)}</div><div style="padding:0 6px 4px">${p.difficulty==='DIFFICULT'?'<span class="tag h">困难</span>':''}${p.type!=='普通'?`<span class="tag r">${esc(p.type)}</span>`:''}</div>
 <div class="ex">${ex.map(g=>`<span class="exg ${H?(H.has(g.id)?'hit':'dim'):''}" data-gid="${g.id}" title="⭐${esc(g.name)} · ${esc(g.keyword||'')}"><img alt="⭐${esc(g.name)}" src="${g.img}" onerror="this.parentNode.remove()">${kwIcon(g.keyword,'sm')}</span>`).join('')}</div>${rw?`<div class="rw ${H?(H.has(rw.id)?'hit':'dim'):''}" data-gid="${rw.id}" onclick="event.stopPropagation();showGift('${rw.id}')"><span class="trophy" title="11-15F 极限模式关底头目固定奖励">🏆 通关固定奖励</span><span class="exg"><img src="${rw.img}" alt="${esc(rw.name)}" onerror="this.parentNode.remove()">${kwIcon(rw.keyword,'sm')}</span><span class="rn">${esc(rw.name)}</span></div>`:''}${H?`<div class="hitl">✔ ${hit.map(g=>`<span class="exg"><img src="${g.img}" alt="" onerror="this.parentNode.remove()">${kwIcon(g.keyword,'sm')}</span>${esc(g.name)}`).join('、')}</div>`:''}</div>`}
// floor view
// legacy mode values 2 (平行叠加) / 3 (极限) map to 困难, remembering which section to scroll to
if('scrollRestoration' in history)history.scrollRestoration='manual';
const normMode=v=>{v=+v;return v>=1&&v<=3?{m:1,sec:v===2?'sec-6-10':v===3?'sec-11-15':''}:{m:0,sec:''}};
let mode=0,pendingSec='';try{const st=localStorage.getItem('mdMode');if(st!=null){const r=normMode(st);mode=r.m;if(String(st)!==String(r.m))localStorage.setItem('mdMode',r.m)}}catch(e){}
const seg=$('#modeSeg');MODES.forEach((m,i)=>seg.insertAdjacentHTML('beforeend',`<button data-m="${i}">${m}</button>`));
function setMode(m,sec){mode=m;seg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.m===mode));try{localStorage.setItem('mdMode',mode)}catch(e){}renderFloor();
 if(sec)setTimeout(()=>{const el=document.getElementById(sec);if(el)el.scrollIntoView({block:'start'})},60)}
seg.onclick=e=>{if(!e.target.dataset.m)return;setMode(+e.target.dataset.m);saveCats()};
// category filter
const CATS=(()=>{const c={};D.gifts.forEach(g=>{const k=g.keyword||'未录入';c[k]=(c[k]||0)+1});const tail=['泛用','暂无分类','未录入'];
 return Object.keys(c).sort((a,b)=>(tail.indexOf(a)-tail.indexOf(b))||(c[b]-c[a])).map(k=>({k,n:c[k],ex:D.packs.some(p=>p.exclusive.some(i=>G[i]&&(G[i].keyword||'未录入')===k)||(REWARD[p.id]&&(REWARD[p.id].keyword||'未录入')===k))}))})();
let sel=new Set();
try{(JSON.parse(localStorage.getItem('mdCats')||'[]')).forEach(k=>CATS.some(c=>c.k===k)&&sel.add(k))}catch(e){}
function saveCats(){try{localStorage.setItem('mdCats',JSON.stringify([...sel]))}catch(e){}
 if(document.querySelector('#v-floor.on')){const q=new URLSearchParams();if(mode)q.set('m',mode);if(sel.size)q.set('c',[...sel].join(','));const qs=q.toString().replace(/%2C/g,',');const h='#floor'+(qs?'?'+qs:'');if(location.hash!==h)history.replaceState(null,'',h)}}
function renderChips(){$('#catChips').innerHTML=`<button class="chip all ${sel.size?'':'on'}" data-c="">全部 / 清除</button>`+CATS.map(c=>`<button class="chip ${sel.has(c.k)?'on':''} ${c.ex?'':'noex'}" data-c="${esc(c.k)}" title="${c.ex?'':'该类别没有任何卡包专属饰品，选中后 4F 起不会命中卡包'}">${esc(c.k)}<b>${c.n}</b></button>`).join('')}
$('#catChips').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;const k=b.dataset.c;if(!k)sel.clear();else sel.has(k)?sel.delete(k):sel.add(k);saveCats();renderChips();renderFloor()};
const hitsOf=p=>[...p.exclusive.map(i=>G[i]),REWARD[p.id]].filter(g=>g&&sel.has(g.keyword||'未录入'));
function renderFloor(){const fl=mode===0?[1,2,3,4,5].map(F=>({F,mi:0,lab:F+'F'})):[...[1,2,3,4,5].map(F=>({F,mi:1,lab:F+'F'})),{F:'6-10',mi:2,lab:'6-10F',sub:'原平行叠加',id:'sec-6-10'},{F:'11-15',mi:3,lab:'11-15F',sub:'原极限',id:'sec-11-15'}];let shown=0,total=0;
 $('#floorList').innerHTML=fl.map(({F,mi,lab,sub,id})=>{const rng=typeof F==='string';const all=D.packs.filter(p=>p.floors.some(f=>f.modeIdx===mi&&(rng||f.floors.includes(F))));
  const filt=sel.size&&(rng||F>=4);
  const ps=filt?all.filter(p=>hitsOf(p).length):all;if(filt){shown+=ps.length;total+=all.length}
  const lim=rng?[]:ps.filter(p=>{const f=p.floors.find(f=>f.modeIdx===mi);return f&&f.floors.length===1});
  return `${rng?`<div class="sec-h" id="${id}">— 困难 ${lab}（${sub}）—</div>`:''}<div class="floor ${filt?'filt':''}"><h3>${lab} · ${filt?`${ps.length}/${all.length}`:ps.length} 个卡包 ${filt?'<span class="tag r">已按类别筛选</span>':(sel.size?'<span class="tag">前三层不筛选</span>':'')} ${lim.length?`<small>（限定此层：${lim.map(p=>esc(p.name)).join('、')}）</small>`:''}</h3><div class="row">${ps.map(p=>packCard(p,filt?hitsOf(p):null)).join('')||`<span class=hint>${filt?'没有专属饰品命中所选类别的卡包':'无'}</span>`}</div></div>`}).join('');
 if(mode===1)$('#floorList').insertAdjacentHTML('beforeend',hiddenBlock());
 $('#catInfo').innerHTML=sel.size?`已选：${[...sel].map(esc).join('、')} · 4F 起${mode?'（含 6-15F）':''}共显示 ${shown}/${total} 个卡包（同一卡包可出现在多层，按层重复计）`:'未选择类别：显示全部卡包'}
function seasonBox(){const S=D.seasonInfo;if(!S)return;const np=S.newPacks.map(i=>P[i]).filter(Boolean),ng=S.newGifts.map(i=>G[i]).filter(Boolean),cg=S.changedGifts.map(i=>G[i]).filter(Boolean);
 $('#seasonBox').innerHTML=`<div class="season"><img class="sban" src="${S.banner}" alt="西西弗之镜" onerror="this.remove()"><div class="sinfo">
 <h2>第${S.no}赛季 · ${esc(S.name)} <span class="tag">2026-10-15 开放</span></h2>
 <ul><li>本赛季累计新增 <b>${np.length}</b> 个卡包 ${NEW}：${np.map(p=>`<span class="m" onclick="showPack(${p.id})">${esc(p.name)}</span>`).join('、')}（含瓦尔普吉斯、切磋琢春复刻、6号线三段、2号线终点站、刁蛮的顾客）</li>
 <li>本赛季累计新增 <b>${ng.length}</b> 件饰品 ${NEW}（含新合成「狂风呼啸的山丘」、诅咒/祝福饰品及 5 件 11-15F 通关奖励）；其中近期新增 ${(S.recentGifts||[]).length} 件：${(S.recentGifts||[]).map(i=>G[i]).filter(Boolean).slice(0,12).map(g=>`<span class="m" data-gid="${g.id}" onclick="showGift('${g.id}')"><span class="exg"><img src="${g.img}" onerror="this.parentNode.remove()">${kwIcon(g.keyword,'sm')}</span>${esc(g.name)}</span>`).join('、')} 等</li>
 <li>敌人等级提升至 Lv65；困难模式可出现「超级商店」（商品+3、最多 5 件合成），Boss 奖励饰品 4 选 2</li>
 <li>镜像投影/成就已扩展至 100 级；11-15F 极限模式新增 5 个主题卡包及对应通关固定奖励，蜘蛛巢隐藏 Boss 已改为 11-15F 极限模式主题卡包「蜘蛛巢：拇指 / 食指 / 中指 / 环指」，隐藏节点改为管制员、3F 楼层经理、看守/牧师、赤红之神【成熟】</li></ul>
 <p class="hint">数据：灰机维基 ${esc(S.revs.themes)}、${esc(S.revs.gifts)}、${esc(S.revs.events)}。机制与新增项交叉核对 <a target="_blank" href="${S.notice}">官方公告</a> 与 <a target="_blank" href="${S.wikigg}">wiki.gg（Mirror of Sisyphe）</a>。最后更新：2026-12-29（北京时间）</p></div></div>`}
seasonBox();
const HJ='https://limbuscompany.huijiwiki.com/wiki/',WG='https://limbuscompany.wiki.gg/wiki/';
const HB_SRC={hjs:[HJ+'%E8%A5%BF%E8%A5%BF%E5%BC%97%E4%B9%8B%E9%95%9C','灰机·西西弗之镜「隐藏节点」（rev 158212，2026-12-24）'],
 wgs:[WG+'Mirror_of_Sisyphe','wiki.gg·Mirror of Sisyphe「EXTREME Bosses」（rev 208684，2026-12-24）'],
 hjg:[HJ+'E.G.O%E9%A5%B0%E5%93%81','灰机·E.G.O饰品「最近新增饰品及改动」']};
// 西西弗之镜隐藏节点（2026-12 更新后）：键名取自饰品 special 标签「隐藏节点-…」
const HB_INFO={
 '管制员':{label:'管制员',who:'管制员',ally:'wiki.gg 列出 1 名同行单位（中文名未录入）',img:'',
  cue:{icons:['assets/hidden/blunt.webp','assets/hidden/envy.webp'],txt:'节点显示【打击】+【嫉妒】图标',st:'ok'},cueSrc:['hjs','wgs'],
  cueNote:'灰机：战斗节点若显示打击与罪孽-嫉妒，则为管制员。wiki.gg 弱点栏同样为 Blunt + Envy。'},
 '3F楼层经理':{label:'3F 楼层经理',who:'3F 楼层经理',ally:'wiki.gg 标注无同行单位',img:'',
  cue:{icons:['assets/hidden/lust.webp','assets/hidden/wrath.webp'],txt:'节点显示【色欲】+【暴怒】图标',st:'ok'},cueSrc:['hjs','wgs'],
  cueNote:'灰机：战斗节点若显示罪孽-色欲与罪孽-暴怒，则为 3F 楼层经理。wiki.gg 弱点栏同样为 Lust + Wrath。'},
 '牧师':{label:'看守/牧师',who:'看守/牧师',ally:'wiki.gg 列出看守、牧师及 1 名同行单位（同行单位中文名未录入）',img:'',
  cue:{icons:[],txt:'节点【无罪孽或攻击类型标识】',st:'ok'},cueSrc:['hjs','wgs'],
  cueNote:'灰机：若无罪孽或攻击类型标识，则为看守/牧师。wiki.gg 弱点栏为空。饰品标签写作「隐藏节点-牧师」。'},
 '赤红之神[成熟]':{label:'赤红之神【成熟】',who:'赤红之神【成熟】',ally:'wiki.gg 列出 2 名同行单位（中文名未录入）',img:'',
  cue:{icons:['assets/hidden/lust.webp','assets/hidden/gluttony.webp'],txt:'节点显示【色欲】+【暴食】图标',st:'ok'},cueSrc:['hjs','wgs'],
  cueNote:'灰机：战斗节点若显示罪孽-色欲与罪孽-暴食，则为赤红之神【成熟】。wiki.gg 弱点栏同样为 Lust + Gluttony。'}};
const HB_ORDER=['管制员','3F楼层经理','牧师','赤红之神[成熟]'];
const srcLinks=ks=>ks.map(k=>HB_SRC[k]?`<a target="_blank" href="${HB_SRC[k][0]}">${esc(HB_SRC[k][1])}</a>`:'').join(' · ');
const cueIcons=c=>(c.icons&&c.icons.length)?c.icons.map(s=>`<img src="${s}" alt="">`).join(''):'<span class="noicon">—</span>';
function hbCard(h){const I=HB_INFO[h.boss]||{};const on=sel.size?(sel.has(h.g.keyword||'未录入')?'hit':'dim'):'';const c=I.cue||{};
 return `<div class="hbc ${on}"><div class="hbtop">${I.img?`<img class="hbp" src="${I.img}" alt="" onerror="this.remove()">`:''}<div class="hbm"><div class="hbn">${esc(I.label||h.boss)} · ${esc(I.who||'')}</div><div class="hint">同行：${esc(I.ally||'未录入')}</div>
 <div class="hbcue ${c.st||''}">${cueIcons(c)}<div><b>识别：</b>${esc(c.txt||'未录入')} <span class="tag ${c.st==='ok'?'r':'h'}">${c.st==='ok'?'灰机与 wiki.gg 一致':'未录入'}</span><div class="hint">${esc(I.cueNote||'')}</div><div class="hsrc">来源：${srcLinks(I.cueSrc||[])}</div></div></div>
 <div class="hbrw" data-gid="${h.g.id}" onclick="showGift('${h.g.id}')">${gIcon(h.g)}<div><div class="t">🎁 ${esc(h.g.name)}${tierTxt(h.g.tier)}</div>${kwTag(h.g.keyword)}${h.g.cost?`<span class="tag">商店价 ${h.g.cost}</span>`:''}</div></div></div></div>
 <details class="hbd"><summary>数据 · 机制 · 打法</summary>
 <p class="hint">数值、机制与打法：上游维基尚未录入，暂不收录。</p></details></div>`}
function hiddenBlock(){const hs=[...HIDDEN].sort((a,b)=>((HB_ORDER.indexOf(a.boss)+1)||99)-((HB_ORDER.indexOf(b.boss)+1)||99));
 const sp=(D.seasonInfo.v14&&D.seasonInfo.v14.extremeSpiderPacks||[]).map(i=>P[i]).filter(Boolean);
 return `<div class="floor hidden-boss"><h3>🎭 隐藏 Boss · ${hs.length} 个 <span class="tag h">西西弗之镜</span> <span class="tag">筛选不隐藏</span></h3>
 <p class="hint" style="margin:8px 12px 0">西西弗之镜的隐藏节点已由上赛季（名与蛛之镜）的蜘蛛巢 Boss 换成：管制员、3F 楼层经理、看守/牧师、赤红之神【成熟】。${sp.length?`原蜘蛛巢隐藏 Boss 现作为 11-15F 极限模式主题卡包出现：${sp.map(p=>`<span class="m" onclick="showPack(${p.id})">${esc(p.name)}</span>`).join('、')}，其饰品改为对应的极限模式节点通关奖励。`:''}</p>
 <div class="hbquick"><b>进入前识别速查：</b><span><img src="assets/hidden/blunt.webp" alt=""><img src="assets/hidden/envy.webp" alt="">打击 + 嫉妒 → 管制员</span><span><img src="assets/hidden/lust.webp" alt=""><img src="assets/hidden/wrath.webp" alt="">色欲 + 暴怒 → 3F 楼层经理</span><span><img src="assets/hidden/lust.webp" alt=""><img src="assets/hidden/gluttony.webp" alt="">色欲 + 暴食 → 赤红之神【成熟】</span><span><i class="noicon">—</i>无标识 → 看守/牧师</span>
 <div class="hint">图标指战斗节点显示的攻击类型 / 罪孽标识。来源：${srcLinks(['hjs','wgs'])}</div></div>
 <p class="hint" style="margin:8px 12px 0">通过 11 层后，除楼层头目与商店外，每个节点都有 10% 的概率触发隐藏节点，每个楼层只会触发 1 次（灰机）。击败隐藏头目可获得固定 IV 级饰品（灰机），并获得 1000 经费、全体罪人回满（wiki.gg）。<span class="warn">说法冲突：灰机称可以选择撤退战斗来避免与隐藏节点头目交战，wiki.gg 称进入其节点后不可放弃战斗——未核实。</span></p>
 <div class="hbgrid">${hs.map(hbCard).join('')}</div></div>`}
renderChips();
setMode(mode);
// pack view
const opt=(el,arr)=>el.innerHTML=arr.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('');
opt($('#pMode'),[['','全部难度'],...MODES.map((m,i)=>[i,m])]);opt($('#pFloor'),[['','全部楼层'],...[1,2,3,4,5].map(f=>[f,f+'F']),['6-10','6-10F（困难）'],['11-15','11-15F（困难）']]);
opt($('#pType'),[['','全部类型'],...[...new Set(D.packs.map(p=>p.type))].map(t=>[t,t])]);
function renderPacks(){const q=$('#pq').value.trim().toLowerCase(),m=$('#pMode').value,f=$('#pFloor').value,t=$('#pType').value;
 $('#packGrid').innerHTML=D.packs.filter(p=>{if(t&&p.type!==t)return false;
  if(m!==''||f){if(!p.floors.some(x=>(m===''||(m==='0'?x.modeIdx===0:x.modeIdx>=1))&&(!f||(f==='6-10'?x.modeIdx===2:f==='11-15'?x.modeIdx===3:(x.modeIdx<2&&x.floors.includes(+f))))))return false}
  if(q){const hay=(p.name+p.bosses.map(b=>b.name).join()+p.exclusive.map(i=>G[i]?.name).join()).toLowerCase();if(!hay.includes(q))return false}return true}).map(p=>packCard(p)).join('')}
['#pq','#pMode','#pFloor','#pType'].forEach(s=>$(s).oninput=renderPacks);renderPacks();
// gift view
const KW=[...new Set(D.gifts.map(g=>g.keyword))];opt($('#gKw'),[['','全部体系'],...KW.map(k=>[k,k])]);
opt($('#gTier'),[['','全部等级'],...[1,2,3,4,5,6].map(t=>[t,ROMAN[t]+'级']),['0','剧情(0)']]);
opt($('#gSin'),[['','全部罪孽'],...[...new Set(D.gifts.map(g=>g.sin).filter(Boolean))].map(s=>[s,s])]);
opt($('#gPack'),[['','全部专属卡包'],...D.packs.filter(p=>p.exclusive.length).map(p=>[p.id,p.name])]);
opt($('#gFloor'),[['','专属饰品所在楼层'],...[0,1].flatMap(m=>[1,2,3,4,5].map(f=>[m+'_'+f,MODES[m]+' '+f+'F'])),['2_','困难 6-10F'],['3_','困难 11-15F']]);
function fuzzy(h,q){if(h.includes(q))return 2;let i=0;for(const c of h){if(c===q[i])i++;if(i===q.length)return 1}return 0}
function renderGifts(){const q=$('#gq').value.trim().toLowerCase(),kw=$('#gKw').value,ti=$('#gTier').value,si=$('#gSin').value,pk=$('#gPack').value,fl=$('#gFloor').value,hd=$('#gHard').checked,md=$('#gMd').checked;
 let allow=null;if(pk)allow=new Set(P[pk].exclusive);
 if(fl){const[m,f]=fl.split('_');const s=new Set();D.packs.forEach(p=>{if(p.floors.some(x=>x.modeIdx==m&&(!f||x.floors.includes(+f))))p.exclusive.forEach(i=>s.add(i))});allow=allow?new Set([...allow].filter(i=>s.has(i))):s}
 let r=D.gifts.filter(g=>(!kw||g.keyword===kw)&&(ti===''||String(g.tier)===ti)&&(!si||g.sin===si)&&(!allow||allow.has(g.id))&&(!hd||g.special)&&(!md||g.where.includes('镜像迷宫')));
 if(q){r=r.map(g=>[g,Math.max(fuzzy(g.name.toLowerCase(),q),...(g.aliases||[]).map(x=>x.includes(q)?2:0))*3+((g.desc+g.desc1+g.desc2).toLowerCase().includes(q)?1:0)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
 $('#gCount').textContent=`共 ${r.length} 件饰品`;
 $('#giftGrid').innerHTML=r.slice(0,400).map(g=>`<div class="gc" onclick="showGift('${g.id}')" data-gid="${g.id}">${gIcon(g)}<div><div class="t">${esc(g.name)}${tierTxt(g.tier)}${newB(g)}${chgB(g)}</div>
 <div>${kwTag(g.keyword)}${g.sin?`<span class="tag">${esc(g.sin)}</span>`:''}${g.special?`<span class="tag h">${esc(srcLabel(g))}</span>`:''}</div><div class="d">${esc(g.desc)}</div></div></div>`).join('')+(r.length>400?'<p class=hint>仅显示前400条，请缩小筛选范围</p>':'')}
['#gq','#gKw','#gTier','#gSin','#gPack','#gFloor','#gHard','#gMd'].forEach(s=>$(s).oninput=renderGifts);renderGifts();
// recipes
const mini=id=>{const g=G[id];return g?`<span class="mini"><span class="m" onclick="showGift('${id}')" data-gid="${id}"><span class="exg"><img src="${g.img}" onerror="this.parentNode.remove()">${kwIcon(g.keyword,'sm')}</span>${esc(g.name)}</span></span>`:`<span class=tag>#${id} 未录入</span>`};
function recRow(r){const gLab=r.group||'其他';const gIconHtml=KW_FILES[r.group]?kwIcon(r.group,'sm'):'';return `<div class="rec"><span class="tag ${r.packLimited?'r':''} kw">${gIconHtml}${esc(gLab)}</span>${r.inputs.map(mini).join('<span class=op>＋</span>')}<span class="op">➜</span>${mini(r.output)}</div>`}
(()=>{const order=['烧伤','流血','震颤','破裂','呼吸法','沉沦','充能','斩击','突刺','打击'];const gs=[...new Set(D.recipes.map(r=>r.group||''))];
 const named=gs.filter(g=>g).sort((a,b)=>{const ia=order.indexOf(a),ib=order.indexOf(b);if(ia>=0||ib>=0)return(ia<0?99:ia)-(ib<0?99:ib);return a.localeCompare(b,'zh')});
 const opts=[['','全部体系'],...named.map(g=>[g,g])];if(gs.includes(''))opts.push(['__other__','其他（无体系标签）']);
 opt($('#rKw'),opts)})();
function renderRec(){const q=$('#rq').value.trim().toLowerCase(),kw=$('#rKw').value;
 $('#recipeList').innerHTML=D.recipes.filter(r=>{
  if(kw==='__other__'){if(r.group)return false}else if(kw&&r.group!==kw)return false;
  if(!q)return true;return[...r.inputs,r.output].some(i=>G[i]?.name.toLowerCase().includes(q))||(r.group||'').toLowerCase().includes(q)
 }).map(recRow).join('')||'<p class=hint>没有匹配的配方。</p>'}
$('#rq').oninput=renderRec;$('#rKw').oninput=renderRec;renderRec();
// modals
function openM(h){hideTip();$('#mbody').innerHTML=h;$('#modal').classList.add('on')}function closeM(){$('#modal').classList.remove('on')}
$('#modal').onclick=e=>{if(e.target.id==='modal')closeM()};document.onkeydown=e=>{if(e.key==='Escape')closeM()};
function showGift(id){const g=G[id];const rs=D.recipes.filter(r=>r.output===id||r.inputs.includes(id));
 const ps=D.packs.filter(p=>p.exclusive.includes(id));
 openM(`<div class="mh">${gIcon(g)}<div><h2 style="margin:0">${esc(g.name)}${tierTxt(g.tier)}${newB(g)}${chgB(g)}</h2>${g.changed?`<div class="hint">本赛季调整：${esc(g.changed.join("；"))}（来源 Data:Egogift.json）</div>`:""}
 <div><span class="tag kw">体系：${kwIcon(g.keyword)}${esc(g.keyword)}</span>${g.sin?`<span class="tag">罪孽：${esc(g.sin)}</span>`:''}${g.cost?`<span class="tag">商店价 ${g.cost}</span>`:''}${g.hardOnly?'<span class="tag h">困难限定</span>':''}</div>
 ${g.aliases?`<div class="hint">维基旧名：${g.aliases.map(esc).join('、')}</div>`:''}<div class="hint">出现地点：${esc(g.where||'未录入')}${g.event?' · '+esc(g.event):''}${g.special?' · 获得方式：'+esc(srcLabel(g)):''}</div></div></div>
 <div class="eff"><b>效果</b>\n${esc(g.desc||'未录入')}</div>${g.desc1?`<div class="eff"><b>强化+</b>\n${esc(g.desc1)}</div>`:''}${g.desc2?`<div class="eff"><b>强化++</b>\n${esc(g.desc2)}</div>`:''}
 ${REWARD_OF[id]?`<h4>🏆 11-15F 通关固定奖励</h4><div class="mini"><span class="m" onclick="showPack(${REWARD_OF[id].id})">${esc(REWARD_OF[id].name)}</span></div>`:''}
 ${ps.length?`<h4>专属卡包</h4><div class="mini">${ps.map(p=>`<span class="m" onclick="showPack(${p.id})">${esc(p.name)}</span>`).join('')}</div>`:''}
 ${rs.length?`<h4>合成配方</h4>${rs.map(recRow).join('')}`:''}
 ${giftEvents(id)}
 <p class="hint">来源：<a target="_blank" href="https://limbuscompany.huijiwiki.com/wiki/E.G.O%E9%A5%B0%E5%93%81">E.G.O饰品</a> / Data:Giftchoose.tabx · ID ${id}</p>`)}
function showPack(id){const p=P[id];const ex=p.exclusive.map(i=>G[i]).filter(Boolean);
 openM(`<div class="mh"><div class="ban" style="${p.img?`background-image:url('${p.img}')`:''}">${p.img?'':'<div class=ph>无卡包图</div>'}</div><div style="flex:1">
 <h2 style="margin:0">${esc(p.name)}${newB(p)}</h2>${p.isNew?'<div class="hint">西西弗之镜新增卡包（第十章相关）</div>':''}<div>${p.difficulty==='DIFFICULT'?'<span class="tag h">困难卡包</span>':'<span class="tag">普通卡包</span>'}<span class="tag r">${esc(p.type)}</span>${p.floors.length&&!p.floors.some(f=>f.modeIdx===0)?'<span class="tag h">仅困难模式</span>':''}${p.unrecordable?'<span class="tag">不计入图鉴</span>':''}</div>
 <h4>出现楼层</h4><div>${p.floors.map(f=>`<span class="tag">${fTag(f)}</span>`).join('')||'未录入'}</div>
 <h4>头目</h4><div>${p.bosses.map(b=>`<span class="tag">${esc(b.name)}</span>`).join('')||'未录入'}</div></div></div>
 ${REWARD[id]?`<h4>🏆 通关固定奖励 <small>（据灰机饰品「获得方式：极限模式节点」）</small></h4><div class="ggrid"><div class="gc rwc" onclick="showGift('${REWARD[id].id}')" data-gid="${REWARD[id].id}">${gIcon(REWARD[id])}<div><div class="t">${esc(REWARD[id].name)}${tierTxt(REWARD[id].tier)}</div>${kwTag(REWARD[id].keyword)}<span class="tag h">击败关底 Boss 后自动获得</span><div class="d">${esc(REWARD[id].desc)}</div></div></div></div>`:''}
 <h4>⭐ 专属饰品（${ex.length}）</h4><div class="ggrid">${ex.map(g=>`<div class="gc" onclick="showGift('${g.id}')" data-gid="${g.id}">${gIcon(g)}<div><div class="t">${esc(g.name)}${tierTxt(g.tier)}</div>${kwTag(g.keyword)}<div class="d">${esc(g.desc)}</div></div></div>`).join('')||'<span class=hint>该卡包无专属饰品（仅通用饰品池）</span>'}</div>
 ${packEvents(id)}
 <p class="hint">通用饰品池 ${p.pool.length} 件 · 来源：<a target="_blank" href="${D.sources.themes}">Data:Mirrordungeon-theme-floor.json（oldid=133145）</a>、<a target="_blank" href="https://limbuscompany.huijiwiki.com/wiki/%E9%95%9C%E5%83%8F%E8%BF%B7%E5%AE%AB-%E6%95%8C%E6%96%B9%E6%95%B0%E6%8D%AE">镜像迷宫-敌方数据</a></p>`)}
// nav
document.querySelector('nav').onclick=e=>{const v=e.target.dataset.v;if(!v)return;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b===e.target));document.querySelectorAll('.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v));location.hash=v;if(v==='floor')saveCats()};
function route(){const h=location.hash.slice(1),v=h.split('?')[0];const b=document.querySelector(`nav button[data-v="${v}"]`);
 if(b){document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+v))}
 const qs=new URLSearchParams(h.split('?')[1]||'');if(v==='event')setTimeout(()=>{if(qs.has('k'))$('#eKind').value=qs.get('k');if(qs.has('q'))$('#eq').value=qs.get('q');if(qs.has('p'))$('#ePack').value=qs.get('p');renderEvents();if(qs.get('k')==='generic'){const el=document.getElementById('sec-generic');if(el)el.scrollIntoView({block:'start'})}},0)
 if(v==='floor'&&qs.has('m')){const r=normMode(qs.get('m'));pendingSec=r.sec;setMode(r.m,r.sec);saveCats()}
 if(v==='floor'&&qs.has('c')){sel=new Set(qs.get('c').split(',').filter(k=>CATS.some(c=>c.k===k)));saveCats();renderChips();renderFloor()}if(qs.get('q')){$('#gq').value=qs.get('q');renderGifts()}}
window.addEventListener('hashchange',route);route();

// hover tooltip
const tip=document.createElement('div');tip.id='tip';tip.setAttribute('role','tooltip');document.body.appendChild(tip);
let tipT=0,tipEl=null,mx=0,my=0,lastTouch=0;
const canHover=()=>matchMedia('(hover:hover) and (pointer:fine)').matches&&Date.now()-lastTouch>800;
function tipHTML(id){const g=G[id];if(!g)return '';
 const made=D.recipes.filter(r=>r.output===id),used=D.recipes.filter(r=>r.inputs.includes(id));
 const nm=i=>esc(G[i]?.name||('#'+i));
 return `<div class="th">${gIcon(g)}<div><div class="tn">${esc(g.name)}${tierTxt(g.tier)}${newB(g)}${chgB(g)}</div>
 <div><span class="tag kw">体系：${kwIcon(g.keyword)}${esc(g.keyword||'未录入')}</span>${g.sin?`<span class="tag">罪孽：${esc(g.sin)}</span>`:''}${g.cost?`<span class="tag">商店价 ${g.cost}</span>`:''}${g.hardOnly?'<span class="tag h">困难限定</span>':''}</div>
 ${g.aliases?`<div class="tm">维基旧名：${g.aliases.map(esc).join('、')}</div>`:''}${g.where||g.event?`<div class="tm">出现：${esc(g.where||'')}${g.event?' · '+esc(g.event):''}</div>`:''}</div></div>
 <div class="td">${esc(g.desc||'效果未录入')}</div>${g.desc1?`<div class="tl">强化+</div><div class="td">${esc(g.desc1)}</div>`:''}${g.desc2?`<div class="tl">强化++</div><div class="td">${esc(g.desc2)}</div>`:''}
 ${g.packs&&g.packs.length?`<div class="tl">⭐ 专属卡包</div><div class="tm">${g.packs.map(esc).join('、')}</div>`:''}
 ${g.special&&!(g.packs&&g.packs.length)?`<div class="tl">${REWARD_OF[id]?'🏆 获得方式':'获得方式'}</div><div class="tm">${esc(srcLabel(g))}</div>`:''}
 ${made.length?`<div class="tl">合成配方</div>${made.map(r=>`<div class="tm">${r.inputs.map(nm).join(' ＋ ')} ➜ <b>${nm(r.output)}</b>${r.packLimited?' <span class="tag r">卡包限定</span>':''}</div>`).join('')}`:''}
 ${used.length?`<div class="tl">可作为材料（${used.length}）</div>${used.slice(0,4).map(r=>`<div class="tm">${r.inputs.map(nm).join(' ＋ ')} ➜ <b>${nm(r.output)}</b></div>`).join('')}${used.length>4?`<div class="tm">…另有 ${used.length-4} 个，点击查看详情</div>`:''}`:''}
 <div class="tf">点击查看详情</div>`}
function placeTip(){if(!tip.classList.contains('on'))return;const W=innerWidth,Hh=innerHeight,r=tip.getBoundingClientRect(),o=14;
 let x=mx+o,y=my+o;if(x+r.width>W-6)x=mx-o-r.width;if(x<6)x=Math.max(6,W-6-r.width);
 if(y+r.height>Hh-6)y=my-o-r.height;if(y<6)y=Math.max(6,Hh-6-r.height);tip.style.left=x+'px';tip.style.top=y+'px'}
function hideTip(){clearTimeout(tipT);tipEl=null;tip.classList.remove('on')}
document.addEventListener('touchstart',()=>{lastTouch=Date.now();hideTip()},{passive:true});
document.addEventListener('mouseover',e=>{const el=e.target.closest('[data-gid]');if(el===tipEl)return;hideTip();if(!el||!canHover()||!G[el.dataset.gid])return;
 tipEl=el;mx=e.clientX;my=e.clientY;tipT=setTimeout(()=>{if(tipEl!==el)return;tip.innerHTML=tipHTML(el.dataset.gid);tip.classList.add('on');tip.style.left='-9999px';placeTip()},280)});
document.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;placeTip()},{passive:true});
document.addEventListener('mouseout',e=>{if(tipEl&&!tipEl.contains(e.relatedTarget))hideTip()});
['scroll','mousedown','keydown','blur'].forEach(t=>addEventListener(t,hideTip,{passive:true,capture:true}));

// ===== 事件 (v7) =====
const EV=(D.events||[]).map((e,i)=>Object.assign(e,{i}));
const EVURL='https://limbuscompany.huijiwiki.com/wiki/';
const evLine=t=>esc(t).replace(/⟦o:([^⟧]*)⟧/g,'<span class="eo">$1</span>').replace(/⟦ok⟧/g,'<span class="eok">成功</span>').replace(/⟦ng⟧/g,'<span class="eng">失败</span>')
 .replace(/⟦s:([^⟧]*)⟧/g,'<span class="esin">$1</span>').replace(/⟦u:([^⟧]*)⟧/g,'<span class="eitem" title="道具/效果：未在饰品数据中">$1</span>')
 .replace(/⟦g:(\d+)⟧/g,(m,id)=>{const g=G[id];return g?`<span class="eg" data-gid="${id}" onclick="event.stopPropagation();showGift('${id}')"><span class="exg"><img src="${g.img}" onerror="this.parentNode.remove()">${kwIcon(g.keyword,'sm')}</span>${esc(g.name)}</span>`:`<span class="tag">#${id} 未录入</span>`});
const evKindTag=e=>e.kind==='exclusive'?'<span class="tag r">主题包专属</span>':`<span class="tag">通用 · ${esc(e.group)}</span>`;
function evCard(e,open,why){const gs=e.gifts.map(i=>G[i]).filter(Boolean);
 return `<details class="ev ${e.isNew?'evnew':''}" ${open?'open':''}><summary>${e.img?`<img class="evt" loading="lazy" src="${e.img}" onerror="this.remove()">`:'<div class="evt ph">无图</div>'}<div class="evs"><div class="evn">${esc(e.name)}${e.isNew?NEW:''}${e.hasDetail?'':' <span class="tag h">未录入</span>'}</div>
 <div>${evKindTag(e)}${e.packs.map(p=>P[p]?`<span class="tag ep" onclick="event.preventDefault();event.stopPropagation();showPack(${p})">${esc(P[p].name)}</span>`:'').join('')}</div>
 ${why?`<div class="evm">匹配：${why.map(esc).join(' · ')}</div>`:''}${gs.length?`<div class="evg">${gs.map(g=>`<span class="exg" data-gid="${g.id}" title="${esc(g.name)} · ${esc(g.keyword||'')}" onclick="event.preventDefault();event.stopPropagation();showGift('${g.id}')"><img src="${g.img}" onerror="this.parentNode.remove()">${kwIcon(g.keyword,'sm')}</span>`).join('')}</div>`:''}</div></summary>
 <div class="evb">${e.img?`<img class="evi" loading="lazy" src="${e.img}" onerror="this.remove()">`:''}<div class="evc">${e.hasDetail?e.lines.map(l=>`<div class="el d${Math.min(l.d,4)}">${evLine(l.t)}</div>`).join(''):`<p class="hint">维基「探索事件」页尚未录入该事件（ID ${e.id}）的名称、选项与奖励，此处不做推测。</p>`}
 <p class="hint">来源：<a target="_blank" href="${EVURL}%E6%8E%A2%E7%B4%A2%E4%BA%8B%E4%BB%B6">探索事件</a>${e.page?` · <a target="_blank" href="${EVURL}${encodeURIComponent(e.page)}">${esc(e.page)}</a>`:''}${e.id?` · ID ${e.id}`:''}${e.how==='section'?' · 卡包归属依据维基「活动卡包」分节':e.how==='pool'?' · 卡包归属依据主题包数据 specialEventPool':''}</p></div></div></details>`}
function packEvents(id){const es=EV.filter(e=>e.kind==='exclusive'&&e.packs.includes(+id));
 return `<h4>🎲 主题包事件（${es.length}）<small>仅本卡包专属</small></h4>${es.length?`<div class="evl">${es.map(e=>evCard(e)).join('')}</div>`:'<div class="hint">维基未记载该卡包的专属事件（可能只出现通用事件）。</div>'}
 <div class="hint"><span class="elink" onclick="closeM();location.hash='event?k=generic'">另可能遇到通用事件（${EV.filter(e=>e.kind==='generic').length}） →</span></div>`}
function giftEvents(id){const es=EV.filter(e=>e.gifts.includes(String(id)));if(!es.length)return '';
 return `<h4>🎲 可从事件获得</h4><div class="mini">${es.map(e=>`<span class="m" onclick="showEvent(${e.i})">${esc(e.name)}${e.kind==='exclusive'?' · '+esc(e.packs.map(p=>P[p]?.name).filter(Boolean).join('/')):' · 通用'}</span>`).join('')}</div>`}
function showEvent(i){openM(evCard(EV[i],true))}
(()=>{const ps=[...new Set(EV.filter(e=>e.kind==='exclusive').flatMap(e=>e.packs))].filter(p=>P[p]).sort((a,b)=>(P[b].isNew?1:0)-(P[a].isNew?1:0)||a-b);
 opt($('#ePack'),[['','全部卡包'],...ps.map(p=>[p,P[p].name+(P[p].isNew?' (NEW)':'')])])})();
const SN=s=>String(s||'').toLowerCase().replace(/[\s·・:：—\-–_,，.。、\/|()（）「」『』【】\[\]!！?？~～'"“”]+/g,'');
const famBase=n=>SN(n).replace(/复刻$/,'');
function evMatch(e,qn,mp){const r=[];
 const pk=e.kind==='exclusive'?e.packs.filter(p=>mp.has(p)):[];if(pk.length)r.push('卡包「'+pk.map(p=>P[p].name).join(' / ')+'」');
 if(SN(e.name).includes(qn))r.push('事件名');
 const gs=e.gifts.filter(i=>G[i]&&[G[i].name,...(G[i].aliases||[])].some(x=>SN(x).includes(qn)));if(gs.length)r.push('奖励饰品「'+gs.map(i=>G[i].name+((G[i].aliases||[]).some(x=>SN(x).includes(qn))&&!SN(G[i].name).includes(qn)?'（旧名 '+G[i].aliases.join('/')+'）':'')).join('、')+'」');
 if(!r.length&&SN(e.lines.map(l=>l.t.replace(/⟦g:(\d+)⟧/g,(m,i)=>G[i]?.name||'').replace(/⟦[^⟧]*⟧/g,'')).join('|')).includes(qn))r.push('选项文本');
 return r}
function renderEvents(){const q=$('#eq').value.trim(),qn=SN(q),pk=$('#ePack').value,k=$('#eKind').value;
 let mp=new Set(),mpList=[];
 if(qn){const hit=D.packs.filter(p=>SN(p.name).includes(qn));const bases=new Set(hit.map(p=>famBase(p.name)));
  D.packs.forEach(p=>{if(bases.has(famBase(p.name)))mp.add(p.id)});mpList=D.packs.filter(p=>mp.has(p.id))}
 const M=new Map();
 const ok=e=>{if(k&&e.kind!==k)return false;if(pk&&!(e.kind==='exclusive'&&e.packs.includes(+pk)))return false;
  if(qn){const r=evMatch(e,qn,mp);if(!r.length)return false;M.set(e.i,r)}return true};
 const ex=EV.filter(e=>e.kind==='exclusive'&&ok(e)),ge=EV.filter(e=>e.kind==='generic'&&ok(e));
 const card=e=>evCard(e,!!qn,M.get(e.i));
 const byPack={};ex.forEach(e=>{const key=e.packs.map(p=>P[p]?.name).join(' / ');(byPack[key]=byPack[key]||{e:[],n:P[e.packs[0]]?.isNew}).e.push(e)});
 const byGrp={};ge.forEach(e=>(byGrp[e.group]=byGrp[e.group]||[]).push(e));
 const pkKeys=Object.keys(byPack).sort((a,b)=>(byPack[b].n?1:0)-(byPack[a].n?1:0));
 const pbox=mpList.length?`<div class="pmatch"><b>匹配到卡包（${mpList.length}）：</b>${mpList.map(p=>{const n=EV.filter(e=>e.kind==='exclusive'&&e.packs.includes(p.id)).length;return `<span class="tag ep" onclick="showPack(${p.id})">${esc(p.name)}${p.isNew?' NEW':''}</span><small>${n?n+' 个专属事件':'维基未记载专属事件'}</small>`}).join(' ')}${mpList.some(p=>!EV.some(e=>e.kind==='exclusive'&&e.packs.includes(p.id)))?'<div class="hint">未记载专属事件的卡包，游戏中可能只出现通用事件。</div>':''}</div>`:'';
 const gm=qn?D.gifts.filter(g=>[g.name,...(g.aliases||[])].some(x=>SN(x).includes(qn))):[];const gNo=gm.filter(g=>!EV.some(e=>e.gifts.includes(String(g.id))));
 const gbox=gNo.length?`<div class="hint">另有同名/含该词的饰品 ${gNo.slice(0,8).map(g=>`<span class="eg" data-gid="${g.id}" onclick="showGift('${g.id}')"><span class="exg"><img src="${g.img}" onerror="this.parentNode.remove()">${kwIcon(g.keyword,'sm')}</span>${esc(g.name)}</span>`).join('')}${gNo.length>8?` 等 ${gNo.length} 件`:''}：没有任何事件以其为奖励。</div>`:'';
 $('#eventList').innerHTML=pbox+gbox+((ex.length?`<div class="sec-h">🎲 主题包专属事件（${ex.length}）</div>`+pkKeys.map(kk=>`<div class="floor"><h3>${esc(kk)}${byPack[kk].n?NEW:''} <small>${byPack[kk].e.length} 个</small></h3><div class="evl">${byPack[kk].e.map(card).join('')}</div></div>`).join(''):'')
  +(ge.length?`<div class="sec-h" id="sec-generic">🌐 通用事件（${ge.length}）</div><p class="hint">不属于任何卡包专属池的事件，按维基「镜像迷宫」各赛季分节归类（表示该事件引入的赛季）。</p>`+Object.keys(byGrp).map(g=>`<div class="floor"><h3>通用 · ${esc(g)} <small>${byGrp[g].length} 个</small></h3><div class="evl">${byGrp[g].map(card).join('')}</div></div>`).join(''):'')
  ||'<p class="hint">没有匹配的事件。</p>');
 const full=EV.filter(e=>e.hasDetail).length;
 $('#eInfo').innerHTML=`共 ${EV.length} 个事件：主题包专属 ${EV.filter(e=>e.kind==='exclusive').length}、通用 ${EV.filter(e=>e.kind==='generic').length}；已录入选项/奖励 ${full}，未录入 ${EV.length-full}。当前显示 ${ex.length+ge.length}。来源：<a target="_blank" href="${EVURL}%E6%8E%A2%E7%B4%A2%E4%BA%8B%E4%BB%B6">探索事件</a>（2026-12-12）+ 主题包数据 specialEventPool（2026-12 同步）。`}
['input','change'].forEach(t=>{$('#eq').addEventListener(t,renderEvents);});$('#ePack').onchange=renderEvents;$('#eKind').onchange=renderEvents;renderEvents();

// ===== page zoom =====
(()=>{const ZS=[0.75,1,1.25,1.5];let z=1;try{const s=parseFloat(localStorage.getItem('mdZoom'));if(ZS.includes(s))z=s}catch(e){}
 const apply=()=>{document.documentElement.style.zoom=z;document.querySelectorAll('.zoomctl button').forEach(b=>b.classList.toggle('on',Math.abs(+b.dataset.z-z)<1e-6));try{localStorage.setItem('mdZoom',z)}catch(e){}};
 const box=document.querySelector('.zoomctl');if(box)box.onclick=e=>{const b=e.target.closest('button[data-z]');if(!b)return;z=+b.dataset.z;apply()};
 apply()})();
