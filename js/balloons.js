/* ============ Pop the balloons ============ */
const popCells=[...document.querySelectorAll('.poplist li')],popCount=$('popcount'),refill=$('refill');
const WORDS=['All six are yours now, Aoun.','One left.','Two left.','Three left.','Four left.','Five left.'];

popCells.forEach(cell=>{
  const btn=cell.querySelector('.pop'),wish=cell.querySelector('.wish');
  // Until it is popped, the wish is a secret from screen readers too.
  wish.setAttribute('aria-hidden','true');
  btn.addEventListener('click',()=>{
    if(cell.classList.contains('popped'))return;
    const r=btn.getBoundingClientRect(),color=getComputedStyle(cell).color;
    cell.classList.add('popped');wish.removeAttribute('aria-hidden');
    music.fx(playPop);
    burst(r.left+r.width/2,r.top+r.height*.3,26,-Math.PI/2,Math.PI*2,480,[color,'#fffaf0']);
    const left=popCells.filter(c=>!c.classList.contains('popped'));
    popCount.textContent=WORDS[left.length];
    $('status').textContent=wish.textContent;
    if(left.length)left[0].querySelector('.pop').focus({preventScroll:true});
    else{
      refill.classList.add('show');refill.focus({preventScroll:true});
      music.fx(playCheer,.25);setTimeout(cannons,350);
    }
  });
});
refill.addEventListener('click',()=>{
  popCells.forEach(c=>{c.classList.remove('popped');c.querySelector('.wish').setAttribute('aria-hidden','true')});
  refill.classList.remove('show');popCount.textContent=popCount.dataset.start;
  popCells[0].querySelector('.pop').focus({preventScroll:true});
});
