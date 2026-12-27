export const renderers=new WeakMap();
export function setPick(el,value){
 if(el)renderers.get(el)?.(String(value));
}
