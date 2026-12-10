// intro da home — mesma sequência da referência:
// clique -> playing (som, letras do meio somem, cortinas abrem 90px, fotos piscam a cada 200ms)
// +0.8s -> sliding (as duas letras vão para as pontas, cortinas abrem até 142px)
// +1.8s -> finishing (cortina direita fecha, as letras somem, overlay desaparece e ficam ART | SPACES)
(function(){
  var intro=document.getElementById('intro');
  if(!intro)return;
  var btn=intro.querySelector('.introbtn'),wm=btn.querySelector('.wm'),audio=intro.querySelector('audio');
  var L=wm.querySelectorAll('i'),A=L[0],B=L[9];           // "L" de LINE e "L" de LINEN (como o R e o L da referência)
  A.classList.add('ka');B.classList.add('kb');
  var imgs=intro.querySelectorAll('.win img'),m=0,flick=null,started=false;
  // ?som=N escolhe outra música da intro (ver musica.html)
  try{var q=new URLSearchParams(location.search).get('som');if(audio&&q&&/^([1-9]|10)$/.test(q))audio.src='assets/som/'+q+'.mp3'}catch(e){}
  function ready(ms){setTimeout(function(){document.body.classList.add('ready')},ms)}
  function x(el){return el.getBoundingClientRect().left}
  function mv(el,dx){el.style.transform='translate3d('+dx+'px,0,0)'}
  btn.addEventListener('click',function(){
    if(started)return;started=true;
    var a0=x(A),b0=x(B),last=x(L[L.length-1]),vw=window.innerWidth,bw=B.getBoundingClientRect().width;
    intro.classList.add('playing');
    if(audio){try{audio.volume=.8;var pr=audio.play();if(pr&&pr.catch)pr.catch(function(){})}catch(e){}}
    if(vw<1024){ready(500);return}                            // no telemóvel a referência só faz fade
    mv(B,last-b0);
    flick=setInterval(function(){imgs[m].classList.remove('on');m=(m+1)%imgs.length;imgs[m].classList.add('on')},200);
    setTimeout(function(){
      intro.classList.add('sliding');
      mv(A,100-a0);mv(B,(vw-100-bw)-b0);                     // as duas letras vão para onde ficam ART e SPACES
      setTimeout(function(){
        intro.classList.add('finishing');
        ready(900);
        setTimeout(function(){clearInterval(flick)},1400);
      },1800);
    },800);
  });
})();

// ART | SPACES: SPACES abre o menu cor-de-rosa com um véu da mesma cor; ART abre art.html
(function(){
  var sp=document.querySelector('.choice .spaces'),art=document.querySelector('.choice .art');
  if(sp)sp.addEventListener('click',function(e){
    e.preventDefault();document.body.classList.add('go');
    setTimeout(function(){location.href=sp.getAttribute('href')},600);
  });
  if(art)art.addEventListener('click',function(e){
    e.preventDefault();document.body.classList.add('go','toart');
    setTimeout(function(){location.href=art.getAttribute('href')},400);
  });
})();

// página musica.html: ouvir cada opção
(function(){
  var cur=null,btn=null;
  document.querySelectorAll('.slist .play').forEach(function(b){
    b.addEventListener('click',function(){
      if(cur){cur.pause();btn.classList.remove('on');btn.textContent='▶'}
      if(btn===b){cur=btn=null;return}
      cur=new Audio(b.dataset.src);cur.volume=.8;btn=b;b.classList.add('on');b.textContent='■';
      cur.addEventListener('ended',function(){b.classList.remove('on');b.textContent='▶';cur=btn=null});
      cur.play().catch(function(){});
    });
  });
})();

// menu: "Projetos" abre o submenu (Residencial / Comercial) na coluna 4
document.querySelectorAll('.mproj').forEach(function(b){
  b.addEventListener('click',function(){b.parentNode.classList.toggle('open')});
});

// listagem: ao passar num projeto mostra a foto atrás
document.querySelectorAll('.plist li').forEach(function(li){
  li.addEventListener('mouseenter',function(){document.body.classList.add('peek')});
  li.addEventListener('mouseleave',function(){document.body.classList.remove('peek')});
});

// imagens aparecem com fade de 0.3s quando carregam (componente Image da referência)
document.querySelectorAll('.phero img,.cell img,.ratio img').forEach(function(im){
  if(im.complete&&im.naturalWidth)return;
  im.classList.add('ld');
  im.addEventListener('load',function(){im.classList.remove('ld')});
});

// menu mobile
(function(){
  var b=document.querySelector('.burger');
  if(!b)return;
  b.addEventListener('click',function(){document.body.classList.toggle('menu-open')});
})();

// PT / EN
function setLang(l){
  document.documentElement.lang=l;
  document.querySelectorAll('[data-'+l+']').forEach(function(el){el.innerHTML=el.dataset[l]});
  document.querySelectorAll('.lang button').forEach(function(b){b.classList.toggle('on',b.dataset.l===l)});
  try{localStorage.setItem('ll-lang',l)}catch(e){}
}
document.querySelectorAll('.lang button').forEach(function(b){b.onclick=function(){setLang(b.dataset.l)}});
try{var s=localStorage.getItem('ll-lang');if(s&&s!=='pt')setLang(s)}catch(e){}

// projeto: clicar na foto grande desce para o conteúdo (botão "Scroll down" da referência)
(function(){
  var h=document.querySelector('.phero');
  if(!h)return;
  h.style.cursor='pointer';
  h.addEventListener('click',function(){window.scrollTo({top:h.offsetTop+h.offsetHeight,behavior:'smooth'})});
})();

// página ART: texto e pinturas aparecem devagar; as pinturas flutuam à volta do texto, cada uma à sua velocidade,
// e deslizam um pouco dentro do recorte; o texto mexe-se só ligeiramente
(function(){
  if(!document.body.classList.contains('artp'))return;
  if(/forma=curvas/.test(location.search))document.body.classList.add('curvas');
  var rv=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -10% 0px'});
    rv.forEach(function(el){var r=el.getBoundingClientRect();if(r.top<window.innerHeight*.9&&r.bottom>0)el.classList.add('in');else io.observe(el)});
  }else rv.forEach(function(el){el.classList.add('in')});
  if(window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  // motor de movimento: um só ciclo requestAnimationFrame
  //  - scroll suave da roda do rato (inércia ligeira); teclado, barra e toque continuam nativos
  //  - posições de base medidas uma vez (sem transform), para o parallax não "tremer" a medir-se a si próprio
  //  - motion blur muito ligeiro nas pinturas, proporcional à velocidade
  var figs=[].slice.call(document.querySelectorAll('.af')),ps=[].slice.call(document.querySelectorAll('.ap'));
  var imgs=figs.map(function(f){return f.querySelector('img')});
  var mob=window.matchMedia('(max-width:1023px)'),flow=document.querySelector('.aflow'),txt=document.querySelector('.atxt');
  var base=[],pbase=[],fbase={top:0,h:0},H=window.innerHeight;
  function fit(){
    flow.classList.remove('stick');
    var th=txt.offsetHeight;
    if(!mob.matches&&th<window.innerHeight-100){flow.style.setProperty('--th',th+'px');flow.classList.add('stick')}
  }
  function measure(){
    H=window.innerHeight;
    var y=window.scrollY;
    figs.forEach(function(f){f.style.transform=''});
    ps.forEach(function(p){p.style.transform=''});
    base=figs.map(function(f){var r=f.getBoundingClientRect();return {c:r.top+y+r.height/2,sp:parseFloat(f.dataset.speed)||0}});
    pbase=ps.map(function(p){var r=p.getBoundingClientRect();return r.top+y+r.height/2});
    var r=flow.getBoundingClientRect();fbase={top:r.top+y,h:r.height};
  }
  fit();measure();
  // descodificar já as pinturas (8 fotos leves) para não haver soluço na primeira vez que entram no ecrã
  imgs.forEach(function(im){if(im.decode)im.decode().catch(function(){})});

  var cur=window.scrollY,target=cur,last=cur,mb=-1,running=false,ours=false,lastLit=-1;
  var fine=window.matchMedia('(pointer:fine)').matches;
  if(fine){
    window.addEventListener('wheel',function(e){
      if(e.ctrlKey||e.defaultPrevented)return;
      e.preventDefault();
      var d=e.deltaY*(e.deltaMode===1?40:e.deltaMode===2?H:1);
      var max=document.documentElement.scrollHeight-H;
      target=Math.max(0,Math.min(max,target+d));
      start();
    },{passive:false});
  }
  window.addEventListener('scroll',function(){
    if(ours){ours=false;return}
    // scroll que não veio de nós (teclado, barra, toque, âncora): acompanhar sem inércia
    target=cur=window.scrollY;start();
  },{passive:true});

  function paint(y,v){
    var k=mob.matches?.35:1;
    for(var i=0;i<figs.length;i++){
      var d=base[i].c-y-H/2;
      if(Math.abs(d)>H*1.6)continue;
      figs[i].style.transform='translate3d(0,'+(d*base[i].sp*k).toFixed(2)+'px,0)';
      imgs[i].style.transform='translate3d(0,'+(d/H*-7).toFixed(3)+'%,0)';
    }
    if(flow.classList.contains('stick')){
      var pr=Math.min(1,Math.max(0,(y-fbase.top)/(fbase.h-H))),n=0;
      for(var j=0;j<ps.length;j++)if(pr>=j/ps.length-0.02)n=j;
      if(n!==lastLit){lastLit=n;ps.forEach(function(p,j){p.classList.toggle('lit',j<=n)})}
    }else{
      for(var j=0;j<ps.length;j++){
        var dp=pbase[j]-y-H/2;
        if(Math.abs(dp)>H*1.2)continue;
        ps[j].style.transform='translate3d(0,'+(dp*-0.03*k).toFixed(2)+'px,0)';
      }
    }
    // motion blur: até 1.1px, só quando se mexe depressa
    var b=Math.min(1.1,Math.max(0,(Math.abs(v)-2)*0.045));
    b=Math.round(b*5)/5;
    if(b!==mb){mb=b;flow.style.setProperty('--mb',b+'px')}
  }
  function frame(){
    cur+= (target-cur)*0.11;
    if(Math.abs(target-cur)<0.4)cur=target;
    if(Math.round(cur)!==Math.round(window.scrollY)){ours=true;window.scrollTo(0,cur)}
    var v=cur-last;last=cur;
    paint(cur,v);
    if(cur!==target||Math.abs(v)>0.05||mb>0)requestAnimationFrame(frame);else running=false;
  }
  function start(){if(!running){running=true;requestAnimationFrame(frame)}}
  window.addEventListener('resize',function(){fit();measure();target=cur=window.scrollY;start()});
  window.addEventListener('load',function(){measure();start()});
  paint(cur,0);
})();
