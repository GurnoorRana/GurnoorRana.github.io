(() => {
  const track=document.getElementById('event-gallery');
  const figures=Array.from(track.querySelectorAll('.event-slide'));
  const controls=document.querySelector('.event-controls');
  if(figures.length<2)return;
  const prev=controls.querySelector('[data-prev]'),next=controls.querySelector('[data-next]'),counter=controls.querySelector('.event-count');
  controls.hidden=false;
  const clips=figures.map(f=>f.querySelector('video'));
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const visibleClips=new Set();
  let activeClip=null;
  function syncPlayback(index){
    const currentClip=clips[index];
    const visible=document.visibilityState==='visible'&&visibleClips.has(currentClip)?currentClip:null;
    for(const clip of clips){
      if(!clip)continue;
      clip.loop=!motion.matches;
      if(clip!==visible&&!clip.paused)clip.pause();
    }
    // A native pause sticks while this slide remains visible.
    if(!visible||motion.matches||!('IntersectionObserver' in window)){activeClip=null;return;}
    if(activeClip!==visible){activeClip=visible;visible.play().catch(()=>{});}
  }
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.isIntersecting&&entry.intersectionRatio>=.45)visibleClips.add(entry.target);
        else visibleClips.delete(entry.target);
      }
      sync();
    },{threshold:[0,.45]});
    clips.filter(Boolean).forEach(clip=>observer.observe(clip));
  }else{
    // Older browsers keep native manual controls without automatic playback.
    clips.filter(Boolean).forEach(clip=>visibleClips.add(clip));
  }
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',()=>{
    if(motion.matches)clips.forEach(clip=>clip?.pause());
    sync();
  });
  function stops(){const left=track.getBoundingClientRect().left,max=track.scrollWidth-track.clientWidth;return figures.map(f=>Math.min(max,Math.max(0,f.getBoundingClientRect().left-left+track.scrollLeft)));}
  function current(positions){return positions.reduce((best,x,i)=>Math.abs(x-track.scrollLeft)<Math.abs(positions[best]-track.scrollLeft)?i:best,0);}
  function sync(){const positions=stops(),i=current(positions),txt=`${i+1} / ${figures.length}`;if(counter.textContent!==txt)counter.textContent=txt;prev.disabled=i===0;next.disabled=i===figures.length-1;syncPlayback(i);}
  function move(delta){const positions=stops(),i=Math.min(figures.length-1,Math.max(0,current(positions)+delta));track.scrollTo({left:positions[i],behavior:'instant'});sync();}
  prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
  // Vertical wheel input pages this gallery only. At either end, let the page scroll.
  let remainder=0, lastWheel=0, lastStep=-Infinity, lastDirection=0, wheelExit=0;
  track.addEventListener('wheel',e=>{
    if(!e.cancelable || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !e.deltaY || Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
    const direction=Math.sign(e.deltaY), now=performance.now();
    if(now-lastWheel>180 || direction!==lastDirection){remainder=0;lastStep=-Infinity;}
    lastWheel=now;lastDirection=direction;
    const scale=e.deltaMode===1?16:e.deltaMode===2?track.clientHeight:1;
    if((direction<0 && prev.disabled)||(direction>0 && next.disabled)){
      remainder=0;
      // Some browsers latch the first outward notch to the horizontal scroller.
      if(wheelExit===direction){wheelExit=0;e.preventDefault();window.scrollBy({top:e.deltaY*scale,behavior:'instant'});}
      return;
    }
    e.preventDefault();
    if(now-lastStep<120)return;
    remainder+=Math.abs(e.deltaY)*scale;
    if(remainder>=35){move(direction);wheelExit=(prev.disabled||next.disabled)?direction:0;remainder=0;lastStep=now;}
  },{passive:false});
  track.addEventListener('keydown',e=>{if(e.target!==track)return; if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}});
  let frame=0;track.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync();});},{passive:true});new ResizeObserver(sync).observe(track);sync();
})();