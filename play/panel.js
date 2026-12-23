const el=document.createElement('dialog')
el.id='desk'
el.setAttribute('aria-labelledby','labName')
document.body.append(el)
let keys=[],fallback,home,category='',clean
export const panel=el
export function configure(menu,noGL){home=menu;fallback=noGL}
export function close(){
 clean?.();clean=null
 if(fallback)return home()
 el.close(); category=''
}
el.oncancel=e=>{e.preventDefault();close()}
el.onclick=e=>{
 const target=e.target.closest('button[data-call]')
 if(target)keys[+target.dataset.call]?.(e)
}
export function button(label,fn,c='',title=''){
 const id=keys.push(fn)-1
 return '<button type="button" data-call="'+id+'" class="'+c+'" '+(title?'title="'+title+'" aria-label="'+title+'"':'')+'>'+label+'</button>'
}
export const row=(...items)=>'<div class="row">'+items.join('')+'</div>'
export const info=t=>'<div class="note">'+t+'</div>'
export const more=t=>'<details><summary>再看一层 · 本次实验规则</summary>'+t+'</details>'
export const picks=(items,index,click)=>row(...items.map((item,i)=>button(item,()=>click(i),i===index?'on':'')))
export const steps=items=>'<div class="strip">'+items.map((s,i)=>'<span style="--i:'+i+'">'+s+'</span>').join('')+'</div>'
export function page(tag,title,body,foot='',variant='',after){
 clean?.(); clean=null
 const first=category!==tag||!el.open
 const last=el.scrollTop,focus=document.activeElement?.dataset?.call
 category=tag
 const html='<div class="cap"><b>SEA LIVE　 /　'+tag+'</b>'+row(button('目录',home),button(fallback?'返回':'关闭 ×',close))+'</div><div class="sheet '+variant+'"><h2 id="labName">'+title+'</h2>'+body+'</div>'+(foot?'<div class="foot">'+foot+'</div>':'')
 const elements=Array.from(html.matchAll(/data-call="(\d+)"/g),m=>keys[+m[1]])
 let n=0
 el.innerHTML=html.replace(/data-call="\d+"/g,()=> 'data-call="'+n+++'"')
 keys=elements
 if(!el.open)el.showModal()
 if(!first&&focus)el.querySelector('[data-call="'+focus+'"]')?.focus({preventScroll:true})
 el.scrollTop=first?0:last
 clean=after?.(el)
}
