export function valid(d) {
  const text=(s,max)=>typeof s==='string' && s.trim().length>0 && s.length<=max &&
    !/[\p{Cc}<>]/u.test(s.replace(/\r?\n/g,''));
  return !!d && Object.keys(d).length===6 && d.consent===true &&
    text(d.name,100) && !/[\r\n]/.test(d.name) &&
    text(d.email,254) && /^[\w.+-]{1,64}@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,63}$/i.test(d.email) &&
    typeof d.project==='string' && /^[1-7]$/.test(d.project) &&
    (d.message==='' || text(d.message,500)) && text(d.token,2048) && !/\s/.test(d.token);
}
