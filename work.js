const projects=[
['cosmetics','Organic Shop','E-commerce · Shopify','#ffc5ae','sc-home.webp','sc-pdp-m.webp','Independent redesign concept','How do you choose between 96 similar jars?','The catalogue asks shoppers to compare products that look alike. I made the first choice about the step in their routine and the second about the scent.','sc-home.mp4','A menu for a body care routine','I grouped products by what you do with them. Wash, scrub and melt became a sequence shoppers could follow. A single action adds the full routine to the cart.','sc-shelf.webp','What I would test','I built a working Shopify theme. The next step is to watch shoppers find a scrub in their preferred scent and check whether they understand what goes into the cart.','https://lgf5411.github.io/Organic-shop/','Explore prototype'],
['tallink','Tallink','Campaign · Art direction','#14284b','x-landing.webp','paus-916.jpg','Independent campaign concept','Can December wait for a day?','A holiday offer has to compete with a lot of noise. I built the campaign around a quiet image of a ship at night, with its reflection forming a pause symbol.','paus-916.mp4','One idea across formats','I wrote the offer in Estonian and English and adapted the same image for the landing page, portrait film, banners and print.','banner-wide.webp','From mood to booking','The landing page moves from the invitation to pause into the practical details of the trip. Prices and dates are examples for the concept.','https://lgf5411.github.io/Talink/','See the campaign'],
['pilk','Pilk','Studio identity · Web design','#f4bdde','morph.jpg','','Personal studio project','Will it still read at 320 × 50?','A single campaign can need dozens of layouts. I wanted people to see how a message survives the smallest placement before they send a brief.','morph.mp4','Move between sizes','I designed the offer and pricing, then used a changing banner to show how the same headline, image and call to action fit different proportions.','sizes.webp','A multilingual brief','I developed the studio site with Claude in Estonian, English and Russian. The sample campaigns use fictional businesses to demonstrate the service.','https://lgf5411.github.io/pilk/','Visit Pilk']
].map(([id,name,category,color,main,phone,status,problem,intro,media,h1,decision,second,h2,detail,url,cta])=>{
 const path=f=>f.startsWith('/')?'assets'+f:'assets/work/'+id+'/'+f;
 return {id,name,category,color,main:path(main),phone:phone&&path(phone),status,problem,intro,media:path(media),h1,decision,second:path(second),h2,detail,url:url.startsWith('https')?url:path(url),cta}
})
const $=q=>document.querySelector(q),grid=$('#projects'),modal=$('dialog'),article=$('article')
grid.innerHTML=projects.map(p=>`<button class="card" aria-haspopup="dialog" data-id="${p.id}"><span class="im"><img src="${p.main}" alt="" loading="lazy"></span><span><b>${p.name}</b><small>${p.problem}</small></span><span class="lnk" aria-hidden="true"></span></button>`).join('')
let current=0
function showCase(){
 let idx=projects.findIndex(p=>p.id===location.hash.slice(1))
 if(idx<0){if(modal.open)modal.close();article.innerHTML='';return}
 current=idx
 const p=projects[idx]
 article.innerHTML=`<p class="kind">${p.status}</p><h2 id="caseTitle">${p.name}</h2><p class="q">${p.problem}</p><div class="acts"><a class="btn" target="_blank" rel="noopener" href="${p.url}">${p.cta}</a></div>
 ${p.media.endsWith('mp4')?`<video playsinline muted loop autoplay preload="metadata" aria-label="${p.name} walkthrough" src="${p.media}"></video>`:`<img src="${p.media}" alt="${p.name}">`}
 <p>${p.intro}</p><h3>${p.h1}</h3><p>${p.decision}</p><img src="${p.second}" alt="${p.name}. ${p.h1}"><h3>${p.h2}</h3><p>${p.detail}</p>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;$('#close').focus({preventScroll:true})
}
grid.onclick=e=>{let b=e.target.closest('button');if(b)location.hash=b.dataset.id}
function next(){history.replaceState(null,'','#'+projects[(current+1)%projects.length].id);showCase()}
$('#next').onclick=next
function closeProject(){history.replaceState(null,'','#more');showCase()}
$('#close').onclick=closeProject
modal.oncancel=e=>{e.preventDefault();closeProject()}
modal.onclick=e=>{if(e.target===modal)closeProject()}
window.addEventListener('hashchange',showCase);showCase()
