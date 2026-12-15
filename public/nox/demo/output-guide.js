import {h} from './dom.js';

export function localOnly(title='This setting stays in the NOX preview.'){
  return h('span',{class:'local-only',title},'Local only');
}
