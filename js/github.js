// GitHub API helper — token stays in browser localStorage only.
const GH={token:()=>localStorage.getItem('af_token')||'',
async api(path,opt={}){const r=await fetch('https://api.github.com'+path,{...opt,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+this.token(),'X-GitHub-Api-Version':'2022-11-28',...(opt.headers||{})}});
 if(!r.ok)throw new Error(r.status+' '+(await r.text()).slice(0,300));return r.status===204?null:r.json()},
me(){return this.api('/user')},repos(){return this.api('/user/repos?per_page=100&sort=updated')},
branches(o,r){return this.api(`/repos/${o}/${r}/branches?per_page=100`)},
contents(o,r,p,ref){return this.api(`/repos/${o}/${r}/contents/${encodeURIComponent(p).replaceAll('%2F','/')}?ref=${ref}`)},
async fileText(o,r,p,ref){const f=await this.contents(o,r,p,ref);return{sha:f.sha,text:decodeURIComponent(escape(atob(f.content.replace(/\n/g,''))))}},
commit(o,r,p,ref,text,sha,msg){return this.api(`/repos/${o}/${r}/contents/${p.split('/').map(encodeURIComponent).join('/')}`,{method:'PUT',body:JSON.stringify({message:msg||'Update via AppForge',content:btoa(unescape(encodeURIComponent(text))),branch:ref,sha})})},
workflows(o,r){return this.api(`/repos/${o}/${r}/actions/workflows`)},
dispatch(o,r,w,ref){return this.api(`/repos/${o}/${r}/actions/workflows/${w}/dispatches`,{method:'POST',body:JSON.stringify({ref})})},
runs(o,r){return this.api(`/repos/${o}/${r}/actions/runs?per_page=20`)},
artifacts(o,r,id){return this.api(`/repos/${o}/${r}/actions/runs/${id}/artifacts`)}};
