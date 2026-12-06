export function h(tag, attributes = {}, ...children) {
  const element=document.createElement(tag);
  for (const [key,value] of Object.entries(attributes)) {
    if (value===undefined || value===false) continue;
    element.setAttribute(key,value===true ? '' : String(value));
  }
  element.append(...children.flat().filter(value=>value!==undefined && value!==null));
  return element;
}

export function button(label, action, className='btn') {
  const control=h('button',{type:'button',class:className},label);
  control.addEventListener('click',action);
  return control;
}
