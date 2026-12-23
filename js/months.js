/* ============ Flags swing open as they scroll into view ============ */
const flagWatch=new IntersectionObserver(list=>{
  for(const e of list)if(e.isIntersecting){e.target.classList.add('in');flagWatch.unobserve(e.target)}
},{rootMargin:'0px 0px -12% 0px',threshold:.3});
document.querySelectorAll('.rope li').forEach(li=>flagWatch.observe(li));
