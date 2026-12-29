(()=>{
'use strict'
const by=k=>document.getElementById(k)
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n}
for(const bar of document.querySelectorAll('.wave'))for(const p of [24,68,100,44,78,35,56,23]){
  const tick=node('b');tick.style.height=p+'%';bar.append(tick)
}
if(location.hash==='#poster')return
const story=[
 {code:'C02',title:'颜色改了。还有一处呢？',a:['谷雨','我捡到一件蓝色的雨衣，左口袋里有一张车票。','凑近话筒'],b:['谷雨','我捡到一件黄色的雨衣，右口袋里有一张车票。','凑近话筒'],hint:'只有原录整句，没有备用条。',opts:['补“黄色”','让谷雨补整句','沿用原音'],right:1,note:'左口袋也改成了右口袋。只修颜色仍会和剧情冲突。补录要求最好给出完整新句，演员能把停连也接起来。',actor:'谷雨'},
 {code:'C04',title:'字没变，话筒换了人。',a:['谷雨','终点站，杉木桥。'],b:['林叔','终点站，杉木桥。'],hint:'修订稿由林叔接过话筒。两角分属不同演员。',opts:['给林叔开单','给谷雨开单','不用录'],right:0,note:'核对说话人和台词同样重要。把新句交给林叔，同时在制作总表写清谷雨的旧录已停用。',actor:'林叔'},
 {code:'C05',title:'照着原句念，还能用吗？',a:['白榆','你再念一遍。','追问'],b:['白榆','你再念一遍。','压低声音，放慢'],hint:'已听过原录，声音很亮，语速比前一句快。没有其他录次。',opts:['保留原录','只改文件名','按新提示补录'],right:2,note:'导演改变了表演要求，现有素材也没有可替换录次。单独比对台词文字，会漏掉这次补录。',actor:'白榆'},
 {code:'C06',title:'句号变问号，先听一遍。',a:['谷雨','杉木桥。'],b:['谷雨','杉木桥？'],hint:'审听确认原音已有疑问语气，导演认可，字音、节奏和时长均合适。',opts:['必须重录','登记沿用','删掉此句'],right:1,note:'标点变化值得提醒，最终要看听感和导演要求。这次登记沿用即可，避免没有必要的返录。'},
 {code:'C10',title:'这句以前不存在。',a:null,b:['白榆','先别挂电话。'],hint:'后加的一句，编号独立。下句 C09 原音已经确认可用。',opts:['连下句都重录','替换 C09 的文件','单独录 C10'],right:2,note:'新增一句用独立编号。只按行号重排可能让后面的音频全部错位，所以要保留仍然有效的对应关系。',actor:'白榆'},
 {code:'C07',title:'一段原音没有去处。',a:['林叔','到站记得叫我。'],b:null,hint:'导演确认撤词，旧音频要留档。',opts:['登记撤下','让林叔录静音','删掉原文件'],right:0,note:'制作总表要有撤词记录，演员的补录单不需要空条。保留源文件，剪辑时从当前时间线移除即可。'}
]
let index=0,picks=[]
function draw(){
  const s=story[index]
  by('card').replaceChildren();by('buttons').replaceChildren();by('feedback').hidden=true;by('next').hidden=true
  by('advance').replaceChildren(...story.map((v,i)=>node('i','',i<=index?'on':'')))
  by('counter').textContent=String(Math.min(index+1,6)).padStart(2,'0')+' / 06'
  if(!s){summary();return}
  by('hero').textContent=s.title
  by('lead').textContent=index===0?'你是夜班短剧的录音导演。看两版台词和场记，决定谁要重录。':'失物电台　·　第六集　/　'+s.code
  for(const [r,v]of [[s.a,'旧稿'],[s.b,'新稿']]){
    const el=node('div',null,'row'),k=node('span',v+'  /  '+s.code)
    k.append(node('b',r?.[0]||'—'))
    const p=node('p')
    if(r?.[2])p.append(node('small','（'+r[2]+'）'))
    p.append(r?.[1]||'本稿没有这一句。')
    el.append(k,p);by('card').append(el)
  }
  const memo=node('div','','memo');memo.append(node('b','场记'),s.hint);by('card').append(memo)
  for(const [i,o]of s.opts.entries()){
    const b=node('button',o)
    b.onclick=()=>choose(i)
    by('buttons').append(b)
  }
  by('next').textContent=index===story.length-1?'看补录单':'下一条'
  if(index>0)by('buttons').firstElementChild.focus({preventScroll:true})
}
function choose(i){
  if(picks.length!==index)return
  const s=story[index],yes=s.right===i
  picks.push({yes,code:s.code})
  ;[...by('buttons').children].forEach((b,j)=>{b.disabled=true;b.classList.toggle('active',j===i)})
  const d=by('feedback')
  d.replaceChildren(node('h2',yes?'与场记一致':'导演选择了「'+s.opts[s.right]+'」'),node('p',s.note))
  d.hidden=false;by('next').hidden=false;by('next').focus({preventScroll:true})
  by('next').scrollIntoView({block:'nearest'})
}
function summary(){
  by('hero').textContent='六处变化，四句需要重录。'
  by('lead').textContent='你的选择有 '+picks.filter(r=>r.yes).length+' 处与本集导演一致。按场记整理后，演员会收到下面这些句子。'
  const groups=new Map()
  for(const x of story)if(x.actor){if(!groups.has(x.actor))groups.set(x.actor,[]);groups.get(x.actor).push(x)}
  for(const [name,rows]of groups){
    const line=node('div','','row'),box=node('div')
    const label=node('span',rows.length+' 句');label.append(node('b',name))
    for(const r of rows){const p=node('p');p.append(node('strong',r.code+'　'),r.b[1]);if(r.b[2])p.append(node('small',r.b[2]));box.append(p)}
    line.append(label,box);by('card').append(line)
  }
  const memo=node('div','','memo')
  memo.append(node('b','制作组另记'),'C06 沿用，C07 撤下。发给演员的文件只放本人要补录的内容。')
  by('card').append(memo);by('redo').focus({preventScroll:true})
}
function top(){by('counter').scrollIntoView({block:'nearest'})}
by('next').onclick=()=>{index++;draw();top()}
by('redo').onclick=()=>{index=0;picks=[];draw();top()}
draw()
})()
