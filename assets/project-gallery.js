(function(){
 const match=location.pathname.match(/project-([0-9a-f-]{36})\.html$/i);
 if(!match)return;
 const projectId=match[1];
 const categoryOrder=["threeD","plans","facades","photos","images"];
 const categoryNames={threeD:"3D-визуализации",plans:"Планировки",facades:"Фасады",photos:"Фотографии построенных домов",images:"Дополнительные изображения"};
 const css=`
 .project-gallery-live{max-width:1180px;margin:38px auto 42px;padding:0 24px}
 .project-gallery-live h2{font-size:clamp(23px,3vw,30px);margin:0 0 10px}
 .project-gallery-live .gallery-intro{margin:0 0 24px;color:var(--muted);line-height:1.6}
 .project-gallery-live .media-group{margin:25px 0}
 .project-gallery-live .media-group h3{font-size:19px;margin:0 0 13px}
 .project-gallery-live .media-group h3 small{font-size:12px;color:var(--muted);font-weight:500;margin-left:7px}
 .project-gallery-live .media-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px}
 .project-gallery-live .media-thumb{display:block;min-width:0;padding:5px;border:1px solid var(--line,#ddd);border-radius:11px;background:var(--card,#f7f7f7);color:var(--text);cursor:zoom-in;text-align:left;overflow:hidden}
 .project-gallery-live .media-thumb img{display:block;width:100%;height:160px;object-fit:cover;border-radius:7px;background:#eee}
 .project-gallery-live .media-thumb span{display:block;padding:7px 3px 3px;font-size:11px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .project-gallery-live .media-thumb:hover{border-color:#b82025}
 .project-gallery-viewer{position:fixed;inset:0;z-index:10000;display:none;align-items:center;justify-content:center;flex-direction:column;gap:12px;padding:62px 76px 24px;background:rgba(0,0,0,.94)}
 .project-gallery-viewer.open{display:flex}
 .project-gallery-viewer img{max-width:100%;max-height:calc(100vh - 130px);object-fit:contain}
 .project-gallery-viewer button{position:absolute;border:1px solid #ffffff88;background:#222;color:white;border-radius:50%;width:46px;height:46px;font-size:25px;cursor:pointer}
 .project-gallery-viewer .viewer-close{top:14px;right:16px}.project-gallery-viewer .viewer-prev{left:16px;top:50%;transform:translateY(-50%)}.project-gallery-viewer .viewer-next{right:16px;top:50%;transform:translateY(-50%)}
 .project-gallery-viewer .viewer-caption{color:white;font-size:13px;text-align:center}
 @media(max-width:850px){.project-gallery-live .media-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.project-gallery-live .media-thumb img{height:130px}}
 @media(max-width:560px){.project-gallery-live{padding:0 16px}.project-gallery-live .media-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.project-gallery-live .media-thumb img{height:118px}.project-gallery-viewer{padding:60px 48px 20px}}
 `;
 const style=document.createElement("style");style.textContent=css;document.head.appendChild(style);
 function loadScript(src){return new Promise((resolve,reject)=>{const s=document.createElement("script");s.src=src;s.onload=resolve;s.onerror=reject;document.head.appendChild(s);});}
 function esc(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
 async function init(){
  const anchor=document.querySelector(".project-seo-grid");
  if(!anchor)return;
  // Put the existing full photo/plan gallery first, so opening a project
  // takes visitors straight to its images rather than the SEO summary.
  const existingGallery=document.querySelector(".project-gallery-section");
  if(existingGallery){
   anchor.parentNode.insertBefore(existingGallery,anchor);
   return;
  }
  const section=document.createElement("section");section.className="project-gallery-live";section.innerHTML="<h2>Фотографии и изображения проекта</h2><p class='gallery-intro'>Загружаем 3D-визуализации, планировки, фасады и фотографии проекта…</p>";
  anchor.insertAdjacentElement("afterend",section);
  try{
   if(!window.supabase)await loadScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js");
   if(!window.houseStroyClient)await loadScript("assets/supabase-config.js?v=20261112-5");
   const {data,error}=await window.houseStroyClient.from("project_media").select("category,storage_path,title,alt_text,sort_order").eq("project_id",projectId).order("sort_order",{ascending:true});
   if(error)throw error;
   const images=(data||[]).filter(x=>x.storage_path);
   if(!images.length){section.innerHTML="<h2>Фотографии и изображения проекта</h2><p class='gallery-intro'>Изображения для этого проекта пока не добавлены.</p>";return;}
   const base=window.HOUSE_STROY_SUPABASE.url+"/storage/v1/object/public/project-media/";
   const groups=categoryOrder.map(category=>({category,items:images.filter(x=>x.category===category)})).filter(x=>x.items.length);
   const all=groups.flatMap(g=>g.items.map(item=>({src:base+item.storage_path,alt:item.alt_text||item.title||categoryNames[g.category]})));
   section.innerHTML="<h2>Фотографии и изображения проекта</h2><p class='gallery-intro'>Все изображения проекта: 3D-визуализации, планировки, фасады и фотографии. Нажмите на изображение, чтобы увеличить его.</p>"+groups.map(g=>"<div class='media-group'><h3>"+categoryNames[g.category]+" <small>"+g.items.length+"</small></h3><div class='media-grid'>"+g.items.map((item,i)=>{const src=base+item.storage_path,alt=item.alt_text||item.title||categoryNames[g.category],idx=all.findIndex(x=>x.src===src);return "<button class='media-thumb' type='button' data-image-index='"+idx+"' aria-label='Увеличить изображение'><img src='"+esc(src)+"' alt='"+esc(alt)+"' loading='"+(i<2?"eager":"lazy")+"'><span>"+esc(alt)+"</span></button>";}).join("")+"</div></div>").join("");
   const viewer=document.createElement("div");viewer.className="project-gallery-viewer";viewer.setAttribute("role","dialog");viewer.setAttribute("aria-modal","true");viewer.setAttribute("aria-label","Просмотр фотографий проекта");viewer.innerHTML="<button class='viewer-close' type='button' aria-label='Закрыть'>×</button><button class='viewer-prev' type='button' aria-label='Предыдущее изображение'>‹</button><img alt=''><button class='viewer-next' type='button' aria-label='Следующее изображение'>›</button><div class='viewer-caption'></div>";document.body.appendChild(viewer);
   const viewImg=viewer.querySelector("img"),caption=viewer.querySelector(".viewer-caption");let current=0;
   function show(i){current=(i+all.length)%all.length;viewImg.src=all[current].src;viewImg.alt=all[current].alt;caption.textContent=(current+1)+" / "+all.length+" · "+all[current].alt;viewer.classList.add("open");document.body.style.overflow="hidden";}
   function close(){viewer.classList.remove("open");document.body.style.overflow="";viewImg.src="";}
   section.querySelectorAll("[data-image-index]").forEach(b=>b.addEventListener("click",()=>show(Number(b.dataset.imageIndex))));
   viewer.querySelector(".viewer-close").addEventListener("click",close);viewer.querySelector(".viewer-prev").addEventListener("click",()=>show(current-1));viewer.querySelector(".viewer-next").addEventListener("click",()=>show(current+1));viewer.addEventListener("click",e=>{if(e.target===viewer)close();});
   document.addEventListener("keydown",e=>{if(!viewer.classList.contains("open"))return;if(e.key==="Escape")close();if(e.key==="ArrowLeft")show(current-1);if(e.key==="ArrowRight")show(current+1);});
  }catch(error){console.error("Project gallery load failed:",error);section.innerHTML="<h2>Фотографии и изображения проекта</h2><p class='gallery-intro'>Не удалось загрузить галерею. Полные фотографии и планировки можно открыть по кнопке «Все фото и планировки».</p>";}
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();