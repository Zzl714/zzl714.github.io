'use strict';
const $ = s=>document.querySelector(s);
const {name:author,orcid,education:edu,papers}=window.PROFILE;
const allPosts=[...window.BLOG_POSTS].sort((a,b)=>b.date.localeCompare(a.date));
const topics={all:['全部','All'],research:['研究笔记','Research'],code:['技术文章','Code'],life:['生活随笔','Life']};
const nav={about:['关于我','About'],blog:['博客','Blog'],papers:['论文','Publications'],cv:['简历','CV'],news:['近况','News'],archive:['归档','Archive']};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const edition=document.documentElement.dataset.edition;
const base=edition==='default'?'./':'../';
const homeDescriptions={en:"Zhaolin Zhang, Shandong Agricultural University. Research on tomato growth prediction, greenhouse climate control and radar signal processing. Publications, CV and blog.",zh:"张朝林（Zhaolin Zhang），山东农业大学信息科学与工程学院。番茄长势预测、温室环境优化控制与雷达信号处理，个人简历、期刊论文及博客。"};
const editionUrl=(lang,page)=>base+lang+'/index.html'+(page==='about'?'':'#/'+page);
let en=false,view='about',param='',route='',posts=[];
const translated=p=>['title','intro','body'].every(k=>p.en?.[k]?.trim());
const authorName=()=>en?author:profile.chineseName;
const t=(cn,eng)=>en?eng:cn;
const loc=(p,k)=>(en?p.en:p.zh)?.[k];
const external=(url,label)=>/^https?:\/\//i.test(url)?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>':esc(label);
const href=path=>edition==='default'?'#/'+(en?'en/':'zh/')+path:'#/'+path;
const languageSwitch=()=>'<div class="languages" role="group" aria-label="'+t('切换语言','Language')+'">'+['zh','en'].map(lang=>{
 const current=lang===(en?'en':'zh'),text=lang==='en'?'English':'中文';
 const dest=lang==='en'&&view==='post'&&!allPosts.some(p=>p.slug===param&&translated(p))?'blog':route;
 return '<a class="lang" lang="'+(lang==='en'?'en':'zh-CN')+'" hreflang="'+(lang==='en'?'en':'zh-CN')+'" href="'+esc(editionUrl(lang,dest))+'" '+(current?'aria-current="true"':'')+'>'+text+'</a>';
}).join('<span aria-hidden="true">/</span>')+'</div>';
const icon=(id,size=19)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+({
 moon:'<path fill="currentColor" stroke="none" d="M21.7 15.6A10.2 10.2 0 0 1 8.55 2.4 10.12 10.12 0 1 0 21.7 15.6Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.5 1.5m11.2 11.2 1.5 1.5M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="1.5"/><path d="M15 5V3H3v13h2"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 folder:'<path d="M3 5h7l2 3h9v12H3z"/>',
 print:'<path d="M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6zM18 11h1"/>'
})[id]+'</svg>';
const art=p=>['radar','tomato','fan','laptop'].includes(p.art)?'<span class="art '+p.art+'" aria-hidden="true"></span>':'';
const idLink=()=>'<a class="orcid" href="'+esc(orcid)+'" target="_blank" rel="noopener noreferrer"><span class="id" aria-hidden="true">iD</span>ORCID <span>'+esc(orcid.split('/').pop())+'</span></a>';
const topic=k=>t(...(topics[k]||topics.all));
function longDate(d){
 const dt=new Date(d+'T00:00:00');
 return en?dt.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):dt.getFullYear()+'年'+(dt.getMonth()+1)+'月'+dt.getDate()+'日'
}
function theme(){
 const dark=document.documentElement.dataset.theme==='dark';
 const b=$('#theme');
 b.title=dark?t('切换至日间模式','Switch to light mode'):t('切换至夜间模式','Switch to dark mode');b.setAttribute('aria-label',b.title);b.innerHTML=icon(dark?'sun':'moon',20);
}
function header(){
 const active=view==='post'?'blog':view;
 $('#top').innerHTML='<div class="wrap nav"><a class="brand" href="'+href('about')+'">'+seal+'<span>'+esc(authorName())+'</span></a><nav id="links" aria-label="'+t('主导航','Main menu')+'">'+['about','papers','news','cv','blog','archive'].map(k=>'<a href="'+href(k)+'" '+(k===active?'aria-current="page"':'')+'>'+t(...nav[k])+'</a>').join('')+'</nav><div class="actions">'+languageSwitch()+'<button class="icon" id="theme"></button><button class="icon menu" aria-label="'+t('导航菜单','Menu')+'" aria-controls="links" aria-expanded="false">'+icon('menu',22)+'</button></div></div><div id="read-progress"></div>';
 theme();
 $('footer').innerHTML='<div class="wrap"><span>© 2026 '+esc(authorName())+'</span>'+idLink()+'</div>';
 $('.skip').textContent=t('跳至正文','Skip to content');
}
function meta(p){
 const body=loc(p,'body'),minutes=Math.max(1,Math.ceil(en?body.trim().split(/\s+/).length/190:body.length/320));
 return '<div class="meta"><span>'+icon('calendar',15)+'<time datetime="'+esc(p.date)+'">'+esc(longDate(p.date))+'</time></span><b>·</b><span class="cat">'+topic(p.category)+'</span><b>·</b><span>'+t(minutes+' 分钟阅读',minutes+' min read')+'</span>'+'</div>'
}
function searchButton(){return '<button class="search-open" type="button" aria-label="'+(posts.length?t('搜索文章和论文','Search articles and papers'):t('搜索论文','Search publications'))+'">'+icon('search')+'<span>'+t('搜索','Search')+'</span></button>'}
function blog(){
 const k=Object.hasOwn(topics,param)?param:'all';
 if(!posts.length)return '<div class="hero"><h1>'+esc(authorName())+t('的博客','’s Blog')+'</h1><p>'+t('研究笔记与技术文章','Research notes and technical articles')+'</p></div><div class="empty-feed">'+t('暂时还没有文章。','No posts yet.')+'</div>';
 return '<div class="hero"><h1>'+esc(authorName())+t('的博客','’s Blog')+'</h1><p>'+t('研究笔记与技术文章','Research notes and technical writing')+'</p></div><div class="filters"><div class="topics" role="navigation" aria-label="'+t('文章分类','Categories')+'">'+Object.keys(topics).map(n=>'<a href="'+href('blog'+(n==='all'?'':'/'+n))+'" '+(n===k?'aria-current="true"':'')+'>'+topic(n)+'</a>').join('')+'</div>'+searchButton()+'</div><div id="collection">'+(posts.filter(p=>k==='all'||p.category===k).map(p=>'<article class="post"><div class="copy"><h2><a href="'+href('post/'+encodeURIComponent(p.slug))+'">'+esc(loc(p,'title'))+'</a></h2><p>'+esc(loc(p,'intro'))+'</p>'+meta(p)+'</div>'+art(p)+'</article>').join('')||'<p class="section">'+t('这个分类还没有文章。','No posts in this category yet.')+'</p>')+'</div>'
}
function angle(){
 return '<div class="demo"><svg viewBox="0 0 380 172" role="img" aria-label="'+t('速度在雷达视线上的投影','Velocity projected onto the line of sight')+'"><path d="M30 142H350" stroke="currentColor" opacity=".55"/><path d="M70 142 A120 120 0 0 1 310 142" stroke="currentColor" stroke-dasharray="4 4" fill="none" opacity=".25"/><path class="project" stroke="currentColor" opacity=".7" stroke-dasharray="5 4"/><path class="motion" stroke="var(--link)" stroke-width="3"/><path class="radial" stroke="#ce832c" stroke-width="5"/><circle cx="190" cy="142" r="4" fill="currentColor"/><circle class="point" r="6" fill="var(--link)"/><text x="20" y="165">'+t('远离','Away')+'</text><text x="359" y="165" text-anchor="end">'+t('靠近','Toward')+'</text></svg><label for="angle">'+t('夹角','Angle')+' <strong id="deg"></strong><input type="range" min="0" max="180" value="60" step="1" id="angle"><output for="angle" id="velocity"></output></label></div>';
}
function projection(){
 const el=$('#angle'); if(!el)return;
 const deg=Number(el.value),a=deg*Math.PI/180,x=190+120*Math.cos(a),y=142-120*Math.sin(a);
 $('.motion').setAttribute('d','M190 142L'+x+' '+y);$('.radial').setAttribute('d','M190 142H'+x);$('.project').setAttribute('d','M'+x+' '+y+'V142');
 $('.point').setAttribute('cx',x);$('.point').setAttribute('cy',y);$('#deg').textContent=deg+'°';$('#velocity').textContent=t('径向速度 ','Radial velocity ')+(1.2*Math.cos(a)).toFixed(2)+' m/s';
}
function article(p){
  const blocks=[];
 let code=false,buf=[];
 const flush=()=>{if(buf.length)blocks.push(buf.join('\n'));buf=[]};
 for(const line of loc(p,'body').trim().split(/\r?\n/)){
   if(/^\s*```[\w+-]*\s*$/.test(line)){
     if(code){buf.push(line);flush()}else{flush();buf.push(line.trim())}
     code=!code
   }else if(code)buf.push(line);
   else if(!line.trim())flush();
   else if(line.startsWith('## ')){flush();blocks.push(line)}
   else buf.push(line);
 }
 flush();
 const body=blocks.map(s=>{
 s=s.trim();if(s==='[[angle]]')return angle();
 if(s.startsWith('## '))return '<h2>'+esc(s.slice(3))+'</h2>';
 if(s.startsWith('```'))return '<pre><code>'+esc(s.replace(/^```[^\n]*\n?/,'').replace(/\n?```$/,''))+'</code></pre>';
 return '<p>'+esc(s).replace(/\r?\n/g,'<br>')+'</p>';
 }).join('');
 const links=loc(p,'links')||[], idx=posts.indexOf(p);
 const adjacent=(other,label,cls)=>other?'<a class="'+cls+'" href="'+href('post/'+encodeURIComponent(other.slug))+'"><span>'+label+'</span>'+esc(loc(other,'title'))+'</a>':'';
 return '<article class="detail"><div class="breadcrumb"><a href="'+href('blog/'+p.category)+'">'+topic(p.category)+'</a>'+searchButton()+'</div><h1>'+esc(loc(p,'title'))+'</h1>'+meta(p)+'<div class="story">'+art(p)+body+'</div>'+(links.length?'<section class="section notes"><h2>'+t('延伸阅读','Further reading')+'</h2>'+links.map(([label,url])=>external(url,label)).join('')+'</section>':'')+'<div class="turn">'+adjacent(posts[idx-1],t('上一篇','Previous'),'prev')+adjacent(posts[idx+1],t('下一篇','Next'),'next')+'</div></article>'
}
const profile=window.PROFILE;
const picks=profile.featuredDois.map(doi=>papers.find(w=>w.doi===doi)).filter(Boolean);
const localTitle=w=>en?w.title:(w.titleZh||w.title);
const paperHeading=w=>'<h3>'+external(w.url,localTitle(w))+'</h3>'+(!en&&w.titleZh?'<p class="published-title" lang="en">'+external(w.url,w.title)+'</p>':'');
const nameHeading=()=>en?'<b>'+esc(author.split(' ')[0])+'</b> '+esc(author.split(' ').slice(1).join(' ')):'<b class="zh-name">'+esc(profile.chineseName)+'</b> <span lang="en">'+esc(author)+'</span>';
function monthLabel(value){
 const [y,m]=value.split('-').map(Number);
 return en?new Date(y,m-1,1).toLocaleDateString('en-US',{month:'short',year:'numeric'}):y+' 年 '+m+' 月';
}
function affiliation(){
 const department=external(profile.department,t('电子与通信工程系','Department of Electronics and Communication Engineering'));
 const school=external(profile.school,t('山东农业大学信息科学与工程学院','School of Information Science and Engineering, Shandong Agricultural University'));
 return '<div class="affiliation">'+t('校聘副教授','Associate Professor')+'<span> · </span>'+department+'<span> · </span>'+school+'</div>';
}
function timeline(limit=99){
 const events=papers.map(w=>({y:w.year,m:w.month,html:en?external(w.url,w.label[1])+' appeared in <i>'+esc(w.journal)+'</i>.':'关于'+external(w.url,w.label[0])+'的论文发表于 <i>'+esc(w.journal)+'</i>。'}));
 events.push({y:2025,m:9,html:t('加入山东农业大学信息科学与工程学院。','Joined the School of Information Science and Engineering at Shandong Agricultural University.')},
   {y:2025,m:3,html:t('在哈尔滨工业大学获得信息与通信工程博士学位。','Received a Ph.D. in Information and Communication Engineering from Harbin Institute of Technology.')});
 events.sort((a,b)=>b.y-a.y||b.m-a.m);
 return '<div class="timeline">'+events.slice(0,limit).map(row=>'<div class="update"><time>'+(!row.m?String(row.y):monthLabel(row.y+'-'+row.m))+'</time><div>'+row.html+'</div></div>').join('')+'</div>';
}
function contacts(){
 const row=(label,email)=>'<div><dt>'+label+'</dt><dd><a href="mailto:'+esc(email)+'">'+esc(email)+'</a></dd></div>';
 return '<dl class="contact-list">'+row(t('常用邮箱','Preferred email'),profile.email.primary)+row(t('学校邮箱','University email'),profile.email.university)+'</dl>';
}
function manuscripts(){
 const journals={'IoT-J':'IEEE Internet of Things Journal','TAES':'IEEE Transactions on Aerospace and Electronic Systems','COMPAG':'Computers and Electronics in Agriculture'};
 const {submitted,writing}=profile.progress;
 const keys=[...new Set([...Object.keys(submitted),...Object.keys(writing)])];
 const total=rows=>Object.values(rows).reduce((sum,n)=>sum+n,0);
 const row=(label,a,b)=>'<tr><th scope="row">'+esc(label)+'</th><td>'+a+'</td><td>'+b+'</td></tr>';
 const body=keys.map(key=>row(journals[key]||key,submitted[key]??0,writing[key]??0)).join('');
 return '<table class="submissions" aria-label="'+t('稿件进展','Manuscript status')+'"><thead><tr><th scope="col">'+t('期刊','Journal')+'</th><th scope="col">'+t('已投稿','Submitted')+'</th><th scope="col">'+t('撰写中','In preparation')+'</th></tr></thead><tbody>'+body+'</tbody><tfoot>'+row(t('合计','Total'),total(submitted),total(writing))+'</tfoot></table>';
}
function news(){
 return '<div class="page news"><h1>'+t('近况','News')+'</h1><section class="news-group"><h2>'+t('稿件进展','Manuscripts')+'</h2>'+manuscripts()+'</section><section class="news-group"><h2>'+t('论文发表与个人动态','Publications and career updates')+'</h2>'+timeline()+'</section></div>';
}
function intellectualProperty(){
 const items=(arr,patent)=>arr.map(item=>{
   const link=patent?'https://patents.google.com/patent/'+item.number+'/'+t('zh','en'):'';
   const title=t(...item.title);
   return '<li><div>'+(patent?external(link,title):esc(title))+(patent?'<small>'+esc(t(...item.type))+'</small>':'')+'</div><span class="registration">'+(patent?external(link,item.number):esc(item.number))+'</span></li>';
 }).join('');
 return '<section class="home-block ip"><div class="section-head"><h2>'+t('专利与软件著作权','Patents and software copyrights')+'</h2></div><h3>'+t('专利','Patents')+'</h3><ul>'+items(profile.patents,true)+'</ul><h3>'+t('软件著作权','Software copyright registrations')+'</h3><ul>'+items(profile.software,false)+'</ul></section>';
}
const marker=()=>'<sup class="star" aria-label="'+t('通信作者','Corresponding author')+'" title="'+t('通信作者','Corresponding author')+'">*</sup>';
const authorKey=()=>'<p class="correspondence">'+marker()+t(' 通信作者',' Corresponding author')+'</p>';
const authorsHtml=w=>w.authors.map(a=>{
 const name=a===author?'<strong>'+esc(a)+'</strong>':esc(a);
 return w.corresponding?.includes(a)?'<span class="correspondent">'+name+marker()+'</span>':name;
}).join(', ');
function showIllustration(i){
 const w=papers[i],figure=w.figure,d=$('#find');
 const caption=t('图 '+figure.n+'　','Fig. '+figure.n+' · ')+t(...figure.alt);
 d.classList.add('figure-view');
 d.innerHTML='<div class="find-head"><h2 id="search-title">'+esc(caption)+'</h2>'+closeButton()+'</div><figure><img src="'+base+'figures/'+esc(figure.file)+'" alt="'+esc(t(...figure.alt))+'"><figcaption>'+external(w.url,w.title)+'<br><i>'+esc(w.journal)+'</i> · '+w.year+'</figcaption></figure>';
 d.addEventListener('close',()=>d.classList.remove('figure-view'),{once:true});
 d.showModal();
}
function featured(w){
 const label=w.journal.includes('Vehicular')?'IEEE TVT':w.journal.includes('Instrumentation')?'IEEE TIM':w.journal;
 const fig=w.figure;
 const thumbnail=fig?'<button type="button" class="thumbnail" data-fig="'+papers.indexOf(w)+'" aria-haspopup="dialog" aria-label="'+t('放大查看','Enlarge figure')+' · '+esc(t(...fig.alt))+'"><img loading="lazy" src="'+base+'figures/'+esc(fig.file)+'" alt="'+esc(t(...fig.alt))+'"></button>':'';
 return '<article class="selected"><div class="venue">'+thumbnail+'<div><span>'+esc(label)+'</span><time>'+w.year+'</time></div></div><div class="pub-copy">'+paperHeading(w)+'<p class="authors">'+authorsHtml(w)+'</p><p class="journal">'+esc(w.journal)+', '+w.year+'</p><div class="outlets">'+external(w.url,w.publisher)+'<button data-cite="'+papers.indexOf(w)+'" aria-label="'+t('复制 BibTeX 引用','Copy BibTeX citation')+'">BibTeX</button></div></div></article>';
}
function research(){
 return '<section class="home-block research"><div class="section-head"><h2>'+t('近期研究方向','Current research')+'</h2></div><dl>'+profile.interests.map((row,i)=>{
  const [topic,description]=en?row.en:row.zh;
  return '<div class="area area-'+i+'"><dt>'+esc(topic)+'</dt><dd>'+esc(description)+'</dd></div>';
 }).join('')+'</dl></section>';
}
const seal='<svg class="seal" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 13 20 4l16 9H4Zm2 3h28M7 31h26M4 35h32M10 18v10m6-10v10m8-10v10m6-10v10"/><circle cx="20" cy="10" r="1"/></svg>';
function identity(){
 const rank=t('校聘副教授','Associate Professor');
 const dept=external(profile.department,t('电子与通信工程系','Department of Electronics and Communication Engineering'));
 const school=external(profile.school,t('信息科学与工程学院','School of Information Science and Engineering'));
 const uni=external(profile.faculty,t('山东农业大学','Shandong Agricultural University'));
 return {rank,dept,school,uni};
}

function collegeIntro(intro){
 const {rank,dept,school,uni}=identity();
 const institution=en?school+', '+uni:uni+school;
 const photo='<img class="portrait" src="'+base+'portrait.jpg" width="1280" height="1589" alt="'+esc(authorName())+'">';
 const profileLinks='<div class="id-links">'+idLink()+'<a class="cv-link" href="'+href('cv')+'">'+t('个人简历','Curriculum vitae')+'</a></div>';
 return '<section class="college"><div class="scholar"><div class="rank">'+rank+'</div><h1>'+nameHeading()+'</h1><div class="dept">'+dept+'<br>'+institution+'</div></div><div class="portrait-wrap">'+photo+'</div><div class="biography"><p>'+intro+'</p><p>'+esc(t(...profile.projects))+'</p></div><div class="info-line">'+contacts()+profileLinks+'</div></section>';
}
function about(){
 const [phd,ms,bs]=edu.map(r=>external(r.url,en?r.en:r.zh)),sdau=external(profile.faculty,en?profile.appointment.en:profile.appointment.zh);
 const intro=en
  ?'Earned a bachelor’s degree in Automation from '+bs+' in 2015, a master’s degree in Instrumentation Engineering from '+ms+' in 2019, and a Ph.D. in Information and Communication Engineering from '+phd+' in March 2025. Joined the faculty of '+sdau+' in September 2025.'
  :'2015 年本科毕业于'+bs+'自动化专业，2019 年获'+ms+'仪器仪表工程硕士学位，2025 年 3 月获'+phd+'信息与通信工程博士学位。同年 9 月起在'+sdau+'任教。';
 const head=collegeIntro(intro);
 const updates='<section class="home-block"><div class="section-head"><h2><a href="'+href('news')+'">'+t('近况','News')+'</a></h2><a href="'+href('news')+'">'+t('全部近况','All news')+'</a></div>'+manuscripts()+timeline(4)+'</section>';
 const selected='<section class="home-block"><div class="section-head"><h2><a href="'+href('papers')+'">'+t('精选论文','Selected publications')+'</a></h2><a href="'+href('papers')+'">'+t('全部论文','All publications')+'</a></div>'+authorKey()+picks.map(featured).join('')+'</section>';
 return '<div class="page home">'+head+research()+updates+selected+intellectualProperty()+'</div>';
}
function education(){
 return '<section class="cv-records"><h2>'+t('教育经历','Education')+'</h2>'+edu.map(e=>'<div class="record"><time>'+monthLabel(e.from)+' – '+monthLabel(e.to)+'</time><div>'+external(e.url,en?e.en:e.zh)+'<small>'+esc(t(...e.degree))+'</small></div></div>').join('')+'</section>';
}
function career(){
 return '<section class="cv-records"><h2>'+t('工作经历','Academic appointment')+'</h2><div class="record"><time>'+monthLabel(profile.appointment.from)+' – '+t('至今','Present')+'</time><div>'+external(profile.faculty,en?profile.appointment.en:profile.appointment.zh)+'<small>'+t('信息科学与工程学院 · 电子与通信工程系','School of Information Science and Engineering, Department of Electronics and Communication Engineering')+'</small></div></div></section>';
}
function byYear(items,key,display){return [...new Set(items.map(key))].map(y=>'<section class="pub-year"><h2>'+esc(y)+'</h2><div>'+items.filter(item=>key(item)===y).map(display).join('')+'</div></section>').join('')}
function bibliography(cv){
 const item=w=>'<article id="pub-'+papers.indexOf(w)+'">'+paperHeading(w)+'<p class="authors">'+authorsHtml(w)+'</p><p class="journal">'+esc(w.journal)+' '+esc(w.volume)+(w.issue?'('+esc(w.issue)+')':'')+', '+esc(w.pages.replace('-','–'))+' ('+w.year+')</p><div class="cites">'+external(w.url,w.publisher)+'<span class="doi">DOI '+esc(w.doi)+'</span>'+'<button type="button" data-cite="'+papers.indexOf(w)+'">'+icon('copy',15)+t('复制 BibTeX','Copy BibTeX')+'</button></div></article>';
 const tools='<div class="actions-row">'+(cv?'<button data-print>'+icon('print')+t('打印或保存 PDF','Print or save PDF')+'</button>':searchButton())+'<button data-bib>'+t('导出全部 BibTeX','Download BibTeX')+'</button></div>';
 const credit=t('论文来源 ','Listed on ')+idLink();
 const projects='<section class="cv-records"><h2>'+t('科研项目','Research projects')+'</h2><p>'+esc(t(...profile.projects))+'</p></section>';
 const lead=cv?'<h1>'+esc(authorName())+' · '+t('个人简历','Curriculum Vitae')+'</h1>'+affiliation()+contacts()+idLink()+tools+career()+education()+research()+projects+'<h2 class="cv-papers">'+t('期刊论文','Journal publications')+'</h2>':'<h1>'+t('论文','Publications')+'</h1><p>'+credit+'</p>'+tools;
 return '<div class="page '+(cv?'cv':'papers')+'">'+lead+authorKey()+byYear(papers,w=>w.year,item)+(cv?intellectualProperty():'')+'</div>';
}
function archive(){
 if(!posts.length)return '<div class="page"><h1>'+t('文章归档','Archive')+'</h1><div class="empty-feed">'+t('暂时还没有文章。','No posts yet.')+'</div></div>';
 return '<div class="page"><h1>'+t('文章归档','Archive')+'</h1><div class="actions-row">'+searchButton()+'</div>'+byYear(posts,p=>p.date.slice(0,4),p=>'<div class="record"><time datetime="'+esc(p.date)+'">'+new Date(p.date+'T00:00:00').toLocaleDateString(en?'en-US':'zh-CN',{month:'short',day:'numeric'})+'</time><div><a href="'+href('post/'+encodeURIComponent(p.slug))+'">'+esc(loc(p,'title'))+'</a><small>'+topic(p.category)+'</small></div></div>')+'</div>';
}
function bib(w){
 const key=w.authors[0].split(' ').pop()+w.year+w.doi.split('/').pop().replace(/[^A-Za-z0-9]/g,'');
 const fields={author:w.authors.join(' and '),title:'{'+w.title+'}',journal:w.journal,year:w.year,volume:w.volume,number:w.issue,pages:w.pages.replace('-','--'),doi:w.doi};
 return '@article{'+key+',\n'+Object.entries(fields).filter(([,v])=>v).map(([k,v])=>'  '+k+' = {'+String(v).replaceAll('&','\\&')+'}').join(',\n')+'\n}';
}
function download(){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([papers.map(bib).join('\n\n')+'\n'],{type:'application/x-bibtex;charset=utf-8'}));
 a.href=url;a.download='Zhaolin-Zhang.bib';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
}
let feedbackTimer;
function notify(s){clearTimeout(feedbackTimer);$('#announce').textContent=s;feedbackTimer=setTimeout(()=>$('#announce').textContent='',2200)}
async function cite(i){
 const code=bib(papers[i]);
 try{await navigator.clipboard.writeText(code);notify(t('已复制 BibTeX','BibTeX copied'))}catch{
 $('#find').innerHTML='<div class="find-head"><h2 id="search-title">BibTeX</h2>'+closeButton()+'</div><textarea readonly style="width:100%;height:15rem"></textarea>';$('#find textarea').value=code;$('#find').showModal();$('#find textarea').select();
 }
}
function closeButton(){return '<button class="icon" data-close aria-label="'+t('关闭','Close')+'">'+icon('close',23)+'</button>'}
function find(){
 const d=$('#find');
 d.innerHTML='<div class="find-head"><h2 id="search-title">'+(posts.length?t('搜索文章和论文','Search articles and papers'):t('搜索论文','Search publications'))+'</h2>'+closeButton()+'</div><input type="search" aria-labelledby="search-title" id="query" placeholder="'+t('输入关键词、作者或 DOI','Keyword, author or DOI')+'"><div id="results" aria-live="polite"></div>';
 d.showModal();$('#query').focus();results('');
}
function results(term){
 const keys=term.toLocaleLowerCase().trim().split(/\s+/),match=s=>keys.every(k=>s.toLocaleLowerCase().includes(k));
 const rows=posts.filter(p=>match([p.zh.title,p.zh.intro,p.zh.body,p.en?.title,p.en?.intro,p.en?.body,topic(p.category),p.date].join(' '))).map(p=>[href('post/'+encodeURIComponent(p.slug)),topic(p.category),loc(p,'title')]);
 papers.forEach((w,i)=>{if(match([w.title,w.titleZh,w.journal,w.doi,w.year,...w.label,...w.authors].join(' ')))rows.push([w.url,t('期刊论文','Paper')+' · '+w.year,localTitle(w)])});
 $('#results').innerHTML=rows.map(([h,k,v])=>'<a href="'+esc(h)+'" '+(h.startsWith('https:')?'target="_blank" rel="noopener noreferrer"':'')+'><small>'+esc(k)+'</small>'+esc(v)+'</a>').join('')||'<p>'+t('没有找到匹配的结果，请换一个关键词。','No matches. Try another keyword.')+'</p>';
}
function progress(){
 const bar=$('#read-progress'),len=document.documentElement.scrollHeight-innerHeight;
 if(bar)bar.style.width=(len>0?Math.min(100,Math.max(0,scrollY/len*100)):0)+'%';
}
function render(){
 if(location.hash==='#main'&&$('#main').hasChildNodes())return;
 if($('#find').open)$('#find').close();
 const parts=location.hash==='#main'?[]:location.hash.slice(1).split('/').filter(Boolean);
 const explicit=['en','zh'].includes(parts[0])?parts.shift():null;
 en=(explicit||(edition==='default'?'en':edition))==='en';
 posts=en?allPosts.filter(translated):allPosts;
 view=parts[0]||'about';try{param=decodeURIComponent(parts[1]||'')}catch{param=''}
 if(!Object.hasOwn(nav,view)&&view!=='post')view='blog';
 route=view+(param?'/'+encodeURIComponent(param):'');
 document.documentElement.lang=en?'en':'zh-CN';
 for(const lang of ['zh','en'])$('link[hreflang="'+(lang==='zh'?'zh-CN':'en')+'"]').href=editionUrl(lang,route);
 header();
 let html='',title=nav[view]?t(...nav[view]):'';
 if(view==='post'){
 const p=posts.find(p=>p.slug===param);
 if(p){html=article(p);title=loc(p,'title')}else html='<div class="page"><h1>'+t('没有找到这篇文章','Article not found')+'</h1><a href="'+href('blog')+'">'+t('返回博客','Back to blog')+'</a></div>';
 }else if(view==='papers'||view==='cv')html=bibliography(view==='cv');
 else html=({blog,about,news,archive})[view]();
 document.title=view==='about'?t(profile.chineseName+' · '+author,author+' | Academic Homepage'):(title||t('文章','Post'))+' | '+authorName();
 const summary=view==='post'?posts.find(p=>p.slug===param):null;
 $('meta[name="description"]').content=summary?loc(summary,'intro'):view==='about'?t(homeDescriptions.zh,homeDescriptions.en):document.title;
 $('#main').innerHTML=html;
 $('#main').focus({preventScroll:true});
 projection();
 const target=view==='papers'&&/^\d+$/.test(param)?document.getElementById('pub-'+param):null;
 if(target)target.scrollIntoView({block:'start'});else window.scrollTo(0,0);
 progress();
}
function menu(show){$('#links').classList.toggle('open',show);$('.menu').setAttribute('aria-expanded',String(show));$('.menu').innerHTML=icon(show?'close':'menu',22)}
document.addEventListener('input',e=>{if(e.target.id==='query')results(e.target.value);if(e.target.id==='angle')projection()});
document.addEventListener('click',e=>{
 const node=e.target.closest('button,a');
 if(!e.target.closest('.menu')&&$('#links').classList.contains('open'))menu(false);
 if(e.target===$('#find')&&(e.clientX<$('#find').getBoundingClientRect().left||e.clientX>$('#find').getBoundingClientRect().right||e.clientY<$('#find').getBoundingClientRect().top||e.clientY>$('#find').getBoundingClientRect().bottom))$('#find').close();
 if(!node)return;
 if(node.matches('a.skip')){e.preventDefault();$('#main').focus();return}
 if(node.matches('#results a')&&$('#find').open)$('#find').close();
 if(node.matches('a[href^="#/"]')){
 if($('#find').open)$('#find').close();
 if(location.hash===node.hash){e.preventDefault();render()}
 }
 if(node.id==='theme'){
 const v=document.documentElement.dataset.theme==='dark'?'light':'dark';
 document.documentElement.dataset.theme=v;try{localStorage.setItem('zz-theme',v)}catch{}theme()
 }else if(node.matches('.menu'))menu(!$('#links').classList.contains('open'));
 else if(node.matches('[data-print]'))window.print();
 else if(node.matches('[data-bib]'))download();
 else if(node.matches('[data-fig]'))showIllustration(+node.dataset.fig);
 else if(node.matches('[data-cite]'))cite(+node.dataset.cite);
 else if(node.matches('.search-open'))find();
 else if(node.matches('[data-close]'))$('#find').close();
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#links').classList.contains('open')){menu(false);$('.menu').focus()}
 if((e.key==='/'||(e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey)))&&!$('#find').open){e.preventDefault();find()}
 if(e.key==='Enter'&&e.target.id==='query'&&$('#results a')&&!e.isComposing){e.preventDefault();$('#results a').click()}
});
window.addEventListener('hashchange',render);window.addEventListener('scroll',progress,{passive:true});window.addEventListener('resize',progress);
render();

