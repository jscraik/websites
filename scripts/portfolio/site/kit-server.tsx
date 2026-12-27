import React from 'react';
import {renderToStaticMarkup as render} from 'react-dom/server';
import {SiteHeader,SiteFooter} from '@brainwav/brand-kit/ui/site-frame';
import {Button,ButtonLink} from '@brainwav/brand-kit/ui/button';
import {Separator} from '@brainwav/brand-kit/ui/separator';
import {ArrowDown,ArrowLeft,ArrowRight,ArrowUpRight,Keyboard,SlidersHorizontal,X, CircleHelp, RefreshCw, Pause, Play, RotateCcw} from 'lucide-react';
const nav=[
 {label:'Work',href:'/proof/'},{label:'About',href:'/now/'},{label:'Contact',href:'#contact'}
];
const miniature="<svg class=\"key-picture size-9\" viewBox=\"0 0 46 46\" aria-hidden=\"true\" fill=\"none\">\n<rect x=\"1\" y=\"1\" width=\"44\" height=\"44\" rx=\"8\" fill=\"#141414\" stroke=\"#646568\"/><rect x=\"4\" y=\"4\" width=\"38\" height=\"37\" rx=\"5\" fill=\"#a4a5a7\"/>\n<circle cx=\"10\" cy=\"9.4\" r=\"4.6\" fill=\"#fafaf8\"/><path d=\"m10 6v3\" stroke=\"#fd7b33\" stroke-width=\"1.5\"/>\n<circle cx=\"36\" cy=\"9.4\" r=\"4.6\" fill=\"#141414\" stroke=\"#2da8ff\" stroke-width=\"1.3\"/><circle cx=\"36\" cy=\"9.4\" r=\"1.6\" fill=\"#fd7b33\"/>\n<g fill=\"#747578\"><rect x=\"15\" y=\"6\" width=\"7.4\" height=\"7.5\" rx=\"1.5\"/><rect x=\"23.6\" y=\"6\" width=\"7.4\" height=\"7.5\" rx=\"1.5\"/><rect x=\"6.4\" y=\"14.6\" width=\"7.4\" height=\"7.5\" rx=\"1.5\" fill=\"#85cfff\"/><rect x=\"15\" y=\"14.6\" width=\"7.4\" height=\"7.5\" rx=\"1.5\"/><rect x=\"23.6\" y=\"14.6\" width=\"7.4\" height=\"7.5\" rx=\"1.5\"/><rect x=\"32.2\" y=\"14.6\" width=\"7.4\" height=\"7.5\" rx=\"1.5\"/></g>\n<g fill=\"#fafaf8\"><rect x=\"6.4\" y=\"23.5\" width=\"7.4\" height=\"7.5\" rx=\"1.5\"/><rect x=\"15\" y=\"23.5\" width=\"7.4\" height=\"7.5\" rx=\"1.5\"/><rect x=\"23.6\" y=\"23.5\" width=\"7.4\" height=\"7.5\" rx=\"1.5\"/><rect x=\"32.2\" y=\"23.5\" width=\"7.4\" height=\"7.5\" rx=\"1.5\"/><rect x=\"32.2\" y=\"32.1\" width=\"7.4\" height=\"7.5\" rx=\"1.5\"/></g>\n<circle cx=\"10.1\" cy=\"35.8\" r=\"3.5\" fill=\"#141414\"/><rect x=\"15\" y=\"32.1\" width=\"16\" height=\"7.5\" rx=\"1.5\" fill=\"#fd7b33\"/></svg>";
export function header(path:string) {
 const pathInSite=path.startsWith('/work/')||path.startsWith('/demos/')?'/proof/':path;
 return render(<div className="mast-frame">
    <SiteHeader className="compact-heading" site="jscraik" current={pathInSite} links={nav}/>
    <div className="mast-tool"><Button id="keyboard-switch" variant="ghost" type="button" aria-label="Keyboard" title="Open the portfolio keyboard" aria-controls="instrument" aria-expanded={false}><span aria-hidden className="mini" dangerouslySetInnerHTML={{__html:miniature}}/><span>Keyboard</span></Button></div>
  </div>);
}
export function footer(elsewhere) {
 return render(<SiteFooter site="jscraik" className="compact-bottom" links={[]} elsewhere={elsewhere}/>);
}
export function go(href:string,label:string){
 return render(<ButtonLink href={href}>{label}{href.startsWith('#')?<ArrowDown aria-hidden/>:<ArrowUpRight aria-hidden/>}</ButtonLink>);
}
export function arrow(type:string){
 const Icon=type==='→'?ArrowRight:type==='←'?ArrowLeft:type==='↓'?ArrowDown:ArrowUpRight;
 return render(<Icon size={18} aria-hidden/>);
}
export function action(project:number,label:string,variant:'outline'|'link'|'default'='outline'){
 return render(<Button variant={variant} type="button" data-act={'project-'+project} aria-haspopup="dialog">{label}<ArrowUpRight aria-hidden/></Button>);
}
export function invite(project:number,label:string){
 return render(<Button variant="ghost" type="button" data-board={project} aria-controls="instrument"><Keyboard aria-hidden/>{label}</Button>);
}
export const rule=render(<Separator/>);
export const refresh=render(<Button id="refresh-demo" variant="ghost" type="button"><RefreshCw aria-hidden/>Refresh example</Button>);
export const close=render(<Button type="button" size="icon" variant="ghost" className="close" aria-label="Close" autoFocus><X aria-hidden/></Button>);
export const controls=render(<><div id="desk-head">
  <span id="desk-title">Keyboard</span>
  <Button variant="ghost" type="button" id="settings" className="min-w-11" data-act="settings" aria-label="Colour and motion" title="Colour and motion" aria-haspopup="dialog"><SlidersHorizontal aria-hidden/><span>Settings</span></Button>
  <Button type="button" id="fold" variant="outline" size="icon" aria-label="Put keyboard away" title="Put keyboard away"><X aria-hidden/></Button></div>
 <div id="rig" role="group" aria-label="Keyboard controls"><canvas id="render" aria-hidden/><div id="pads"/></div>
 <div id="bench"><span data-lift-control=""/><span className="hint" id="hint">Turn the dial or press a key</span>
 <Button variant="outline" type="button" id="instructions" size="icon" data-act="help" aria-label="How to use the keyboard" title="How to use the keyboard"><CircleHelp aria-hidden/></Button></div></>);

export const puzzleControls=render(<>
 <Button type="button" data-replay variant="ghost" size="icon" title="Replay cube turns" aria-label="Replay cube turns"><Play aria-hidden/><Pause aria-hidden/></Button>
 <Button type="button" data-restore variant="ghost" size="icon" title="Restore portrait" aria-label="Restore portrait"><RotateCcw aria-hidden/></Button>
</>);
