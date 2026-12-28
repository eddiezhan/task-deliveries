/* Original dependency-free accounting model. All amounts are integer fen. */
(function(root, factory) { const api = factory(); if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Ledger = api; })(typeof window !== 'undefined' ? window : globalThis, function() {
  'use strict';
  const HEADER = ['id','channel','booked_cst','state','kind','amount_fen'];
  const KEYS = ['raw','cross','duplicate','pending','refund','fee','net'];
  const labels = {raw:'原始收款通知',cross:'跨期收款',duplicate:'重复收款',pending:'待结收款',refund:'已入账退款',fee:'已入账手续费',net:'当月入账净额'};
  function rowsCSV(input) {
    const text = String(input).replace(/^\uFEFF/,'');
    const rows=[]; let fields=[], field='', quoted=false, afterQuote=false, atStart=true;
    const pushField=()=>{ fields.push(field); field=''; atStart=true; afterQuote=false; };
    const pushRow=()=>{ pushField(); if(!(fields.length===1 && fields[0]==='')) rows.push(fields); fields=[]; };
    for(let i=0;i<text.length;i++) {
      const ch=text[i];
      if(quoted) { if(ch==='"') { if(text[i+1]==='"') {field+='"';i++;} else {quoted=false;afterQuote=true;} } else field+=ch; continue; }
      if(ch===',' || ch==='\r' || ch==='\n') { if(ch===',') pushField(); else { if(ch==='\r' && text[i+1]==='\n')i++; pushRow(); } continue; }
      if(afterQuote) throw new Error('CSV 引号后存在非分隔字符');
      if(ch==='"') { if(!atStart) throw new Error('CSV 引号格式不正确'); quoted=true;atStart=false; }
      else {field+=ch;atStart=false;}
    }
    if(quoted) throw new Error('CSV 引号未闭合');
    if(fields.length || field!=='' || afterQuote) pushRow();
    return rows;
  }
  function validDate(t) {
    const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})\+08:00$/.exec(t);
    if(!m)return false;
    const [y,mo,d,h,mi,s]=m.slice(1).map(Number);
    if(y<1900||mo<1||mo>12||d<1||h>23||mi>59||s>59)return false;
    const x=new Date(Date.UTC(y,mo-1,d,h,mi,s));
    return x.getUTCFullYear()===y && x.getUTCMonth()===mo-1 && x.getUTCDate()===d;
  }
  function parseCSV(input) {
    const rows=rowsCSV(input);
    if(!rows.length || JSON.stringify(rows[0])!==JSON.stringify(HEADER)) throw new Error('表头必须严格为 '+HEADER.join(','));
    const seen=new Map(); const records=[]; let total=0; let min='9999-12',max='1900-01';
    rows.slice(1).forEach((row,i)=>{
      const n=i+2; const bad=(m)=>{throw new Error('源记录 '+n+'：'+m);};
      if(row.length!==HEADER.length)bad('列数错误');
      const [id,channel,booked_cst,state,kind,amount]=row;
      if(!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/.test(id))bad('id 无效');
      if(!channel || channel.trim()!==channel || channel.length>80||/^[=+\-@]/.test(channel)||/[\x00-\x1F\x7F]/.test(channel))bad('门店名称无效');
      if(!validDate(booked_cst))bad('记账时间必须为有效北京时间 +08:00');
      if(!['posted','pending'].includes(state))bad('状态无效');
      if(!['in','refund','fee'].includes(kind))bad('类型无效');
      if(!/^[1-9]\d*$/.test(amount))bad('金额分必须是正整数');
      const amount_fen=Number(amount);
      if(!Number.isSafeInteger(amount_fen)||!Number.isSafeInteger(total+amount_fen))bad('金额超出安全整数范围');
      total+=amount_fen;
      const key=JSON.stringify(row), first=seen.get(id);
      if(first && first.key!==key)bad('同 ID '+id+' 的字段冲突，请修正原始文件');
      if(!first)seen.set(id,{key,line:n});
      const month=booked_cst.slice(0,7); if(month<min)min=month;if(month>max)max=month;
      records.push({line:n,id,channel,booked_cst,state,kind,amount_fen,duplicateOf:first?first.line:null});
    });
    if(records.length && (Number(max.slice(0,4))-Number(min.slice(0,4)))*12+Number(max.slice(5))-Number(min.slice(5))>120) throw new Error('日期范围超过 120 个月；请拆分后导入');
    return records;
  }
  function shiftMonth(m,delta) {
    const [y,mo]=m.split('-').map(Number); const n=y*12+mo-1+delta; const year=Math.floor(n/12),month=n%12+1; return String(year).padStart(4,'0')+'-'+String(month).padStart(2,'0');
  }
  function options(records) {
    const months=records.map(r=>r.booked_cst.slice(0,7)).sort(); const stores=[...new Set(records.map(r=>r.channel))].sort((a,b)=>a.localeCompare(b,'zh-CN'));
    const min=months[0]||'2026-11', max=months[months.length-1]||'2026-11'; const list=[];
    for(let m=min;;m=shiftMonth(m,1)){list.push(m);if(m===max)break;}
    if(max!=='9999-12')list.push(shiftMonth(max,1));return {months:list,stores};
  }
  function model(records,month,store=null) {
    if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))throw new Error('无效月份');
    const scope=records.filter(r=>store===null||r.channel===store);
    const sums={raw:0,cross:0,duplicate:0,pending:0,refund:0,fee:0,net:0};
    const lists=Object.fromEntries(KEYS.map(k=>[k,[]]));
    const byStore=Object.fromEntries(options(records).stores.map(s=>[s,0]));
    const annotated=scope.map(r=>{
      const current=r.booked_cst.slice(0,7)===month; let reason, bucket=null, included=false;
      if(r.kind==='in'){sums.raw+=r.amount_fen;lists.raw.push(r.line);}
      if(!current){reason='跨期 · 非所选月份';if(r.kind==='in')bucket='cross';}
      else if(r.duplicateOf!==null){reason='重复通知 · 首次源记录 '+r.duplicateOf;if(r.kind==='in')bucket='duplicate';}
      else if(r.state==='pending'){reason='待结算 · 未入账';if(r.kind==='in')bucket='pending';}
      else {
        included=true; const signed=r.kind==='in'?r.amount_fen:-r.amount_fen;
        sums.net+=signed;lists.net.push(r.line);byStore[r.channel]+=signed;
        reason=r.kind==='in'?'入账收款':r.kind==='refund'?'入账退款 · 扣减':'入账手续费 · 扣减';
        if(r.kind!=='in')bucket=r.kind;
      }
      if(bucket){sums[bucket]+=r.amount_fen;lists[bucket].push(r.line);}
      return {...r,included,reason,bucket};
    });
    const bridge=sums.raw-sums.cross-sums.duplicate-sums.pending-sums.refund-sums.fee;
    if(bridge!==sums.net)throw new Error('数据未通过账务不变量：原始收款−扣减≠净额');
    return {month,store,sums,lists,rows:annotated,byStore,gap:sums.raw-sums.net,periodRows:annotated.filter(r=>r.booked_cst.slice(0,7)===month).length};
  }
  const money=(fen)=>{ const a=Math.abs(fen); const cents=String(a%100).padStart(2,'0'); const yuan=Math.floor(a/100).toString().replace(/\B(?=(\d{3})+(?!\d))/g,','); return (fen<0?'−':'')+'¥'+yuan+'.'+cents; };
  function visibleRows(m,k='all'){ return k==='all'?m.rows:m.rows.filter(r=>m.lists[k]?.includes(r.line)); }
  const csvCell=s=>'"'+String(s).replace(/"/g,'""')+'"';
  function exportCSV(rows){return '\uFEFF'+['source_row,id,channel,booked_cst,state,kind,amount_fen,included,reason',...rows.map(r=>[r.line,r.id,r.channel,r.booked_cst,r.state,r.kind,r.amount_fen,r.included?'yes':'no',r.reason].map(csvCell).join(','))].join('\r\n')+'\r\n';}
  return {HEADER,KEYS,labels,parseCSV,shiftMonth,options,model,money,visibleRows,exportCSV};
});
