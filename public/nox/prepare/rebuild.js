// Keep section identity independent of titles, file names and the current order.
export function range(entry){
  return entry.first===entry.last?String(entry.first):entry.first+'–'+entry.last;
}

export function compareLayouts(before,after){
  const old=new Map(before.entries.map(e=>[e.id,e]));
  const rows=after.entries.map(e=>{
    const previous=old.get(e.id);
    if(!previous)return {label:'Added'};
    old.delete(e.id);
    if(range(previous)!==range(e))return {label:'Was '+range(previous)};
    if(previous.heading!==e.heading)return {label:'Title or label changed'};
    if(previous.divider!==e.divider||previous.end!==e.end)return {label:'Pages changed'};
    return {};
  });
  const removed=[...old.values()];
  const changes=rows.filter(r=>r.label).length+removed.length;
  return {rows,removed,changes};
}

// Map a manual bookmark through the original PDF and page, including after a split.
function destination(page,old,next){
  if(page<=old.indexCount)return page<=next.indexCount?page:null;
  const prior=old.entries.find(e=>page>=e.first&&page<=e.last);
  if(!prior)return null;
  if(prior.divider&&page===prior.first)return next.entries.find(e=>e.id===prior.id)?.first;
  const original=prior.start+page-prior.first-Number(prior.divider);
  const now=next.entries.find(e=>e.file===prior.file&&original>=e.start&&original<=e.end);
  return now?now.first+Number(now.divider)+original-now.start:null;
}

export function refreshBookmarks(old,next,marks){
  const dropped=[],groups=[],previous=new Map(old.entries.map(e=>[e.id,e]));
  const entries=new Map(next.entries.map(e=>[e.id,e]));
  let group;
  for(const mark of marks){
    const prior=previous.get(mark.section);
    const entry=entries.get(mark.section);
    const followsSection=prior&&mark.page===prior.first;
    const page=followsSection?entry?.first:destination(mark.page,old,next);
    if(!mark.level)group=null;
    if(!page){dropped.push(mark.title);continue}
    const title=entry&&mark.title===prior?.heading?entry.heading:mark.title;
    const mapped={title,page,level:group&&mark.level?1:0};
    if(entry)mapped.section=entry.id;
    if(mapped.level)group.push(mapped);
    else {group=[mapped];groups.push(group)}
  }
  // Deleted bookmarks stay deleted. Only genuinely new sections get a new one.
  for(const e of next.entries){
    if(!previous.has(e.id))groups.push([{title:e.heading,page:e.first,level:0,section:e.id}]);
  }
  groups.sort((a,b)=>a[0].page-b[0].page);
  return {marks:groups.flat(),dropped};
}

export function numberingRange(old,next,from,to){
  const first=from===old.indexCount+1 ? next.indexCount+1 : from;
  const last=to===old.count?next.count:Math.min(to,next.count);
  return {first,last};
}
