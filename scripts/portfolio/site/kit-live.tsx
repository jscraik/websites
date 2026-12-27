import React from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {Button} from '@brainwav/brand-kit/ui/button';
import {Toggle} from '@brainwav/brand-kit/ui/toggle';
import {ToggleGroup,ToggleGroupItem} from '@brainwav/brand-kit/ui/toggle-group';
import {Label} from '@brainwav/brand-kit/ui/label';
import {Textarea} from '@brainwav/brand-kit/ui/textarea';
import {Accordion,AccordionItem,AccordionTrigger,AccordionContent} from '@brainwav/brand-kit/ui/accordion';
import {CopyButton} from '@brainwav/brand-kit/ui/copy-button';
import {Layers,Sun,Moon,ArrowRight} from 'lucide-react';

import {renderers,setPick} from './choice.js';
export {setPick};
function slot(parent:Element,render:(v:string)=>React.ReactNode,initial:string){
 const root=createRoot(parent);
 let last:string;
 const paint=(v:string)=>{
   if(v===last)return;
   last=v;
   flushSync(()=>root.render(render(v)));
 };
 renderers.set(parent,paint);
 paint(initial);
 return ()=>{renderers.delete(parent);root.unmount()};
}
function props(b:Element){
 return Object.fromEntries([...b.attributes].filter(a=>/^(?:id|title|aria-label|aria-controls|aria-haspopup|data-(?!ui))/.test(a.name)).map(a=>[a.name,a.value]));
}
function replace(el:Element){
 const host=document.createElement('span');
 host.className='control-mount';
 el.replaceWith(host);
 return host;
}
function groupLayout(el:HTMLElement){
 if(el.hasAttribute('data-keys'))return {spacing:2,cell:'w-full',layout:'grid w-full grid-cols-2 @min-[538px]:grid-cols-4'} as const;
 if(el.closest('.scenario-control'))return {spacing:0,cell:'scenario w-full',layout:'grid w-full grid-cols-1'} as const;
 if(el.classList.contains('gs-sides'))return {spacing:2,cell:'w-full',layout:'grid w-full grid-cols-3 sm:grid-cols-6'} as const;
 const fit=el.matches('.term-pair,.term-box header>div,.gs-tabs,.gs-faces,.compare-head>div');
 return {spacing:0,cell:fit?'flex-auto':'flex-1',layout:fit?'inline-flex max-w-full':'flex w-full'} as const;
}
function group(el:HTMLElement){
 const choices=[...el.querySelectorAll(':scope > button')];
 const label=el.getAttribute('aria-label')??'Choose a view';
 const initial=String(Math.max(0,choices.findIndex(b=>b.getAttribute('aria-pressed')==='true')));
 el.removeAttribute('role');
 el.removeAttribute('aria-label');
 const {spacing,layout,cell}=groupLayout(el);
 return slot(el,active=>
  <ToggleGroup variant="filled" type="single" value={active} aria-label={label} spacing={spacing}
    className={layout} onValueChange={v=>{if(v!=='')setPick(el,v)}}>
    {choices.map((b,i)=>groupItem(b,i,cell))}
  </ToggleGroup>,initial);
}
function groupItem(button:Element,i:number,cell:string){
 const code=button.getAttribute('data-code'),label=button.textContent;
 const attrs=props(button);
 return <ToggleGroupItem key={i} type="button" value={String(i)} {...attrs}
   aria-label={code?code+' · '+label:attrs['aria-label']} className={cell}>
   {code&&<kbd aria-hidden>{code}</kbd>}{label}
 </ToggleGroupItem>;
}
function simple(b:HTMLButtonElement){
 const attrs=props(b),label=b.textContent;
 const variant=(b.dataset.ui||'outline') as 'default'|'link'|'outline'|'ghost'|'secondary';
 const host=replace(b);
 if(b.hasAttribute('data-next-check'))host.classList.add('next-holder');
 return slot(host,()=> <Button variant={variant} type="button" {...attrs}>

   {label}{b.hasAttribute('data-more')&&<ArrowRight aria-hidden/>}
 </Button>,'');
}
function toggle(b:HTMLButtonElement){
 const attrs=props(b),night=b.classList.contains('gs-night'),label=b.textContent;
 const mark=night?'gs-night':undefined;
 const host=replace(b);
 if(night)host.classList.add('night-toggle');
 return slot(host,pressed=>
  <Toggle variant={night?'default':'filled'} pressed={pressed==='true'} {...attrs} className={mark}
   onPressedChange={v=>setPick(host,v)} title={night?(pressed==='true'?'Light mode':'Dark mode'):undefined}>
   {night?(pressed==='true'?<Sun aria-hidden/>:<Moon aria-hidden/>):label}
  </Toggle>,b.getAttribute('aria-pressed')||'false');
}

function nameEntry(field:HTMLElement){
 const initial=field.textContent??'';
 const key=field.dataset.prefix?'keyboard-entry':'skill-entry';
 const help=field.dataset.prefix?'keyboard-name-help':'name-help';
 return slot(field,()=> <>
   <Label htmlFor={key}>Skill name</Label>
   <Textarea id={key} rows={3} spellCheck={false} autoComplete="off" autoCorrect="off" autoCapitalize="none"
     aria-describedby={help+' '+key+'-result'} defaultValue={initial} maxLength={256}/>
 </>,'');
}

export function mountControls(scope:HTMLElement|Document){
 const clean:Array<()=>void>=[];
 for(const el of scope.querySelectorAll<HTMLElement>('[data-choice]'))clean.push(group(el));
 for(const b of scope.querySelectorAll<HTMLButtonElement>('button[data-ui]'))clean.push(simple(b));
 for(const b of scope.querySelectorAll<HTMLButtonElement>('button[data-toggle]'))clean.push(toggle(b));
 const field=scope.querySelector<HTMLElement>('[data-name-field]');
 if(field)clean.push(nameEntry(field));
 const lift=scope.querySelector<HTMLElement>('[data-lift-control]');
 if(lift)clean.push(slot(lift,v=>
   <Toggle id="explode" variant="outline" pressed={v==='true'} aria-label="Lift keys" onPressedChange={p=>setPick(lift,p)}>
    <Layers aria-hidden/><span>{v==='true'?'Seat keys':'Lift keys'}</span>
   </Toggle>,'false'));
 return ()=>clean.forEach(f=>f());
}

type Detail={scope:HTMLElement,command?:string,title:string,content:string};

// content.mjs has checked this markup. Keep the live nodes through disclosure
// changes so that a new inspector scenario cannot go stale.
function Disclosure({scope,command,title,content}:Detail){
 const [items,setItems]=React.useState<string[]>([]);
 React.useLayoutEffect(()=>{
  const reset=()=>setItems([]);
  if(command)scope.addEventListener('reset-command',reset);
  return ()=>scope.removeEventListener('reset-command',reset);
 },[command,scope]);
 const text=React.useMemo(()=><span dangerouslySetInnerHTML={{__html:title}}/>,[title]);
 const description=React.useMemo(()=><div dangerouslySetInnerHTML={{__html:content}}/>,[content]);
 return <Accordion type="multiple" value={items} onValueChange={setItems}>
   <AccordionItem value="detail"><AccordionTrigger>{text}</AccordionTrigger>
    <AccordionContent>{description}{command&&items.length>0&&<div id="copy-command"><CopyButton label="Copy command" text={command}/></div>}</AccordionContent>
   </AccordionItem>
 </Accordion>;
}

function mountDetail(scope:HTMLElement,details:HTMLDetailsElement,command:string){
 const host=document.createElement('div'),summary=details.querySelector('summary')!;
 host.className=details.className;
 if(details.id)host.id=details.id;
 const title=summary.innerHTML;
 summary.remove();
 const content=details.innerHTML;
 details.replaceWith(host);
 const copy=host.id==='command-disclosure'?command:undefined;
 slot(host,()=> <Disclosure scope={scope} title={title} content={content} command={copy}/>,'');
}

// Native details remain useful before JavaScript loads. Once enhanced, render
// the guide's accordions with the original text and live evidence elements.
export function mountInspector(scope:HTMLElement){
 const field=scope.querySelector('.scenario-control')!;
 const pick=document.createElement('div');
 pick.dataset.choice='';pick.setAttribute('aria-label','Demo scenario');
 pick.append(...field.querySelectorAll('button'));field.append(pick);
 mountControls(scope);
 const copy=scope.querySelector('#copy-command')!;
 const command=scope.querySelector('#command-text')!.textContent!;
 for(const details of scope.querySelectorAll<HTMLDetailsElement>('details'))mountDetail(scope,details,command);
 copy.remove();
 for(const b of scope.querySelectorAll('.stage,.scenario'))b.addEventListener('click',()=>scope.dispatchEvent(new Event('reset-command')));
}
