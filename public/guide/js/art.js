/* 亡者图鉴 · 贴图浏览器。原文件从整合包直接导出。 */
(function(){
  "use strict";
  const escape=v=>String(v??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const asset=path=>path.split('/').map(encodeURIComponent).join('/');
  const fmt=(v)=>v.toLocaleString('zh-CN');
  const route=([k,id])=>({guns:'#/gear/gun/',ammo:'#/gear/ammo/',attachments:'#/me/attachment/'}[k]||'')+encodeURIComponent(id);
  let memory={text:'',group:'全部',state:'全部',max:48};
  window.openTextureLibrary=function(host,inSite){
    const ds=window.WZ_ART;
    if(!host||!ds)return;
    const groups=[...new Set(ds.map(x=>x.kind))], states=[...new Set(ds.map(x=>x.state))];
    const $=q=>host.querySelector(q);
    const tag=s=>'<span class="art-tag '+(s==='更新'?'rev':s==='沿用'?'same':'')+'">'+s+'</span>';
    const option=(s,label)=>'<option value="'+escape(s)+'">'+escape(label||s)+'</option>';
    const hint=inSite?'在图鉴中查看对应条目，或点开贴图保存原文件。':'点开贴图可查看原始路径、下载图片或对比旧版。';
    host.classList.add("art-lib");
    host.innerHTML='<section class="art-banner"><div><small>DECEASEDCRAFT　 /　 5.11.22</small><h1>'+(ds.length>279?'整合包贴图':'新版贴图')+'</h1><p>'+hint+'</p></div><div class="art-counts">'+states.map(s=>'<div><b>'+fmt(ds.filter(x=>x.state===s).length)+'</b><span>'+s+'</span></div>').join('')+'</div></section>'+
    '<section class="art-bar"><label><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" placeholder="搜索文件名、条目 ID 或名称" aria-label="搜索贴图"></label><select aria-label="贴图分类" class="art-cat">'+option('全部','全部分类')+groups.map(s=>option(s,s+'  ('+ds.filter(x=>x.kind===s).length+')')).join('')+'</select><select aria-label="变更类型" class="art-status">'+option('全部','全部状态')+states.map(s=>option(s)).join('')+'</select></section>'+
    '<div class="art-info"><b role="status"></b><button type="button" class="art-reset">重置筛选</button></div><section class="art-cards"></section><button type="button" class="art-more">显示更多</button><dialog class="art-modal"></dialog>';
    const input=$('input'),type=$('.art-cat'),st=$('.art-status'),area=$('.art-cards'),modal=$('dialog'),more=$('.art-more');
    let results=[],index=0;
    function sync(){input.value=memory.text;type.value=memory.group;st.value=memory.state}
    function draw(reset){
      if(reset)memory.max=48;
      memory.text=input.value;memory.group=type.value;memory.state=st.value;
      const terms=memory.text.toLowerCase().trim().split(/\s+/).filter(Boolean);
      results=ds.filter(x=>(memory.group==='全部'||x.kind===memory.group)&&(memory.state==='全部'||x.state===memory.state)&&terms.every(w=>[x.kind,x.file,x.ids,x.title,x.path].join(' ').toLowerCase().includes(w)));
      $('.art-info b').textContent='找到 '+fmt(results.length)+' 张贴图';
      area.innerHTML=results.slice(0,memory.max).map((r,i)=>'<button type="button" class="art-card" data-art-index="'+i+'"><span class="art-pane">'+tag(r.state)+'<img alt="" loading="lazy" decoding="async" src="'+asset(r.src)+'"></span><span class="art-detail"><b title="'+escape(r.title||r.file)+'">'+escape(r.title||r.file)+'</b><code title="'+escape(r.file)+'">'+escape(r.title?r.file:r.kind)+'</code><span><em>'+escape(r.kind)+'</em>'+escape(r.size)+'</span></span></button>').join('')||'<p>没有匹配的贴图，请更换关键词或重置筛选。</p>';
      more.hidden=memory.max>=results.length;
      more.textContent='显示更多 · 还有 '+fmt(Math.max(0,results.length-memory.max))+' 张';
    }
    function zoom(k){
      index=(k+results.length)%results.length;
      const r=results[index];
      function figure(f,label){return '<figure><figcaption>'+label+'</figcaption><div class="art-pane"><img alt="'+escape(r.file)+'" src="'+asset(f)+'"></div></figure>'}
      modal.innerHTML='<header>'+tag(r.state)+'<strong>'+escape(r.title||r.file)+'</strong><button type="button" aria-label="关闭预览" data-art="close">×</button></header><div class="art-inspect">'+
        (r.before?figure(r.before,'CB 5.11.19'):'')+figure(r.src,'Beta 5.11.22')+'</div><p>'+escape(r.kind)+'　·　'+escape(r.size)+(r.ids?'　·　'+escape(r.ids):'')+'</p><code>'+escape(r.path)+'</code><footer><div><button type="button" aria-label="上一张" data-art="prev">‹</button> '+(index+1)+' / '+results.length+' <button type="button" aria-label="下一张" data-art="next">›</button></div><div>'+
        (inSite&&r.link?'<a class="art-entry" href="'+escape(route(r.link))+'">查看条目</a>':'')+'<a class="art-download" href="'+asset(r.src)+'" download="'+escape(r.file)+'">保存原图</a></div></footer>';
      if(!modal.open)modal.showModal();
      modal.scrollTop=0;
    }
    sync();draw(false);
    input.oninput=type.onchange=st.onchange=()=>draw(true);
    more.onclick=()=>{memory.max+=48;draw(false)};
    $('.art-reset').onclick=()=>{memory={text:'',group:'全部',state:'全部',max:48};sync();draw(true)};
    area.onclick=e=>{const a=e.target.closest('[data-art-index]');if(a)zoom(Number(a.dataset.artIndex))};
    modal.onclick=e=>{
      const a=e.target.closest('[data-art]');
      if(e.target.closest('.art-entry'))modal.close();
      if(a){if(a.dataset.art==='close')modal.close();else zoom(index+(a.dataset.art==='next'?1:-1));}
      else if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}
    };
    modal.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();zoom(index+(e.key==='ArrowRight'?1:-1))}};
  };
})();
