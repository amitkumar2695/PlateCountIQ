(() => {
  'use strict';
  const key='cfucounter-feedback-disabled-v1';
  const doc=document;
  const projectPath=location.pathname.split('/').filter(Boolean)[0];
  if(projectPath==='PlateCountIQ'){for(const a of doc.querySelectorAll('a[href^="https://github.com/amitkumar2695/ColonyCounter/"]'))a.href=a.getAttribute('href').replace('/ColonyCounter/','/PlateCountIQ/');}

  const get=id=>doc.getElementById(id);
  const about=get('cfu-about'),popup=get('cfu-feedback-popup');
  if(!about||!popup)return;
  const enabled=get('cfu-feedback-enabled'),never=get('cfu-no-more'),rating=get('cfu-rating'),link=get('cfu-feedback-open');
  let suppressed=false,lastFormat='',timer=0;
  try {suppressed=localStorage.getItem(key)==='1';}catch{}
  function prefer(show){suppressed=!show;try{localStorage.setItem(key,show?'0':'1')}catch{};enabled.checked=show;never.checked=!show;if(!show)popup.hidden=true;}
  enabled.checked=!suppressed;
  enabled.addEventListener('change',()=>prefer(enabled.checked));
  never.addEventListener('change',()=>{if(never.checked)prefer(false)});
  function dismiss(){popup.hidden=true;}
  get('cfu-dismiss').addEventListener('click',dismiss);get('cfu-later').addEventListener('click',dismiss);
  doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&!popup.hidden)dismiss()});
  for(const d of [about]){
    for(const button of d.querySelectorAll('[data-cfu-close]'))button.addEventListener('click',()=>d.close());
    d.addEventListener('click',e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}});
  }
  window.addEventListener('cfucounter:about',e=>{const section=['privacy','terms','intended','license','feedback'].includes(e.detail)?e.detail:'privacy';if(!about.open)about.showModal();get('cfu-'+section)?.scrollIntoView?.({block:'start'});});
  const baseLink=link?.getAttribute('href')||'';
  function prepareLink(){
    if(!link||!baseLink)return;
    if(baseLink.startsWith('https://github.com/')&&baseLink.endsWith('/issues/new')){
      const params=new URLSearchParams({title:'Usability feedback: '+lastFormat+' export',body:'Export format: '+lastFormat+'\nEase of use: '+(rating.value||'Not rated')+'\n\nWhat worked well?\n\nWhat could be improved?\n\nDid you notice display or report inconsistencies?\n\nPlease do not include personal, patient or confidential information, images or sample details.'});
      link.href=baseLink+'?'+params.toString();
    }else if(baseLink.startsWith('mailto:')){
      link.href=baseLink+'?subject='+encodeURIComponent('Usability feedback: '+lastFormat+' export')+'&body='+encodeURIComponent('Export format: '+lastFormat+'\nEase of use: '+(rating.value||'Not rated')+'\n\nWhat worked well?\n\nWhat could be improved?\n\nDo not include personal, patient or confidential details.');
    }else link.href=baseLink;
  }
  rating.addEventListener('change',prepareLink);
  if(link)link.addEventListener('click',()=>{prepareLink();dismiss()});
  window.addEventListener('cfucounter:export',e=>{
    if(suppressed||!['PNG','Excel','PDF'].includes(e.detail))return;
    lastFormat=e.detail;rating.value='';never.checked=false;
    get('cfu-feedback-message').textContent=lastFormat==='PDF'?'The PDF print dialog has closed. Did the report and export workflow meet your needs?':'Your '+lastFormat+' download was requested. Did the report and export workflow meet your needs?';
    prepareLink();clearTimeout(timer);timer=setTimeout(()=>{if(!suppressed)popup.hidden=false;},250);
  });
})();
