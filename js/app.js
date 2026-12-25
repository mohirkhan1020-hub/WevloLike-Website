const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let page='dashboard',curProj=null,curFile='index.html',ghState={};
const store={get projects(){return JSON.parse(localStorage.getItem('af_projects')||'[]')},set projects(v){localStorage.setItem('af_projects',JSON.stringify(v))}};
function toast(m){const t=$('#toast');t.textContent=m;t.style.opacity=1;setTimeout(()=>t.style.opacity=0,2600)}
async function login(){const t=$('#tokenInput').value.trim();if(!t)return toast('Token দাও');localStorage.setItem('af_token',t);
 try{const u=await GH.me();localStorage.setItem('af_user',u.login);enter(u.login)}catch(e){toast('Token ভুল: '+e.message)}}
function loginGuest(){localStorage.setItem('af_user','Guest');enter('Guest (Demo)')}
function enter(u){$('#login').classList.add('hidden');$('#app').classList.remove('hidden');$('#userChip').textContent='👤 '+u;render()}
function logout(){localStorage.removeItem('af_token');location.reload()}
function toggleSide(){$('#side').classList.toggle('open')}
document.querySelectorAll('#side a').forEach(a=>a.onclick=()=>{page=a.dataset.p;render();$('#side').classList.remove('open')});
document.addEventListener('keydown',e=>{if(e.ctrlKey&&e.key==='k'){e.preventDefault();$('#globalSearch')?.focus()}});
function searchPages(q){const a=[...document.querySelectorAll('#side a')].find(x=>x.textContent.toLowerCase().includes(q.toLowerCase()));if(q&&a){page=a.dataset.p;render()}}
function render(){document.querySelectorAll('#side a').forEach(a=>a.classList.toggle('active',a.dataset.p===page));PAGES[page]()}
function card(t,b){return `<div class="card glass"><h3>${t}</h3>${b}</div>`}
const templates=[['🛒 Shop','E-commerce'],['📰 News Portal','News'],['🍽 Restaurant','Business'],['🎓 Learning','Education'],['💬 Chat UI','Social'],['🎵 Music','Entertainment']];
function newProject(name,type='HTML'){const p={id:Date.now(),name:name||'My App',type,created:new Date().toLocaleDateString(),
 files:{'index.html':`<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width"><title>${name||'My App'}</title><link rel="stylesheet" href="style.css"></head><body><h1>${name||'My App'}</h1><p>আমার প্রথম অ্যাপ!</p><button onclick="hi()">Click</button><script src="app.js"><\/script></body></html>`,
 'style.css':'body{font-family:sans-serif;text-align:center;padding:40px;background:#eef2ff}button{background:#7c3aed;color:#fff;border:0;padding:12px 22px;border-radius:12px}',
 'app.js':"function hi(){alert('হ্যালো!')}"},settings:{appName:name||'My App',pkg:'com.example.myapp',url:'https://example.com',color:'#7c3aed'}};
 const ps=store.projects;ps.unshift(p);store.projects=ps;return p}
function saveProj(){const ps=store.projects,i=ps.findIndex(p=>p.id===curProj.id);ps[i]=curProj;store.projects=ps}
const PAGES={
dashboard(){const ps=store.projects;$('#main').innerHTML=`<h1>Welcome back 👋</h1><p class="muted">Free Plan • Firebase নেই • Build হয় তোমার নিজের GitHub Actions-এ</p>
<div class="grid">${card('📁 Projects',`<div class="stat">${ps.length}</div>`)}${card('⭐ Plan','<div class="stat">FREE</div>সব feature খোলা')}
${card('👛 Wallet','<div class="stat">৳0</div>Free — টাকা লাগবে না')}${card('🔨 Build','GitHub Actions<br><button class="btn primary" onclick="go(\'build\')">Build APK</button>')}</div>
<h2>Quick actions</h2><div class="row"><button class="btn primary" onclick="createProj()">+ New Project</button>
<button class="btn ghost" onclick="go('website')">🌐 Website to App</button><button class="btn ghost" onclick="go('github')">🐙 GitHub Editor</button>
<button class="btn ghost" onclick="go('store')">🛍 Store</button></div><h2>Your projects</h2>${projGrid()}`},
projects(){$('#main').innerHTML=`<h1>My Projects</h1><div class="row"><input id="pname" placeholder="Project name"><button class="btn primary" onclick="createProj()">+ Create</button></div><br>${projGrid()}`},
editor(){if(!curProj)curProj=store.projects[0]||newProject('My First App');const files=Object.keys(curProj.files);
 $('#main').innerHTML=`<h1>💻 Code Editor — ${esc(curProj.name)}</h1>
 <div class="tabs">${files.map(f=>`<span class="tab ${f===curFile?'active':''}" onclick="openFile('${f}')">${f}</span>`).join('')}
 <button class="btn ghost" onclick="addFile()">+ File</button><button class="btn primary" onclick="saveCode()">💾 Save</button>
 <button class="btn ghost" onclick="downloadZip()">⬇ Download</button></div><br>
 <div class="editorWrap"><div class="glass card filetree"><b>Files</b>${files.map(f=>`<a class="${f===curFile?'active':''}" onclick="openFile('${f}')">📄 ${f}</a>`).join('')}</div>
 <textarea id="code" spellcheck="false">${esc(curProj.files[curFile]||'')}</textarea>
 <div><iframe id="preview"></iframe><pre class="log" id="consoleLog">Console…</pre></div></div>`;
 $('#code').oninput=runPreview;runPreview()},
github(){$('#main').innerHTML=`<h1>🐙 GitHub Editor</h1><p class="muted">Token দিয়ে তোমার repo-র code edit + commit করো।</p>
 <div class="row"><button class="btn primary" onclick="loadRepos()">Repos লোড করো</button><select id="repoSel"></select><select id="branchSel"></select></div><br>
 <div class="row"><input id="ghPath" placeholder="file path, যেমন index.html / src/App.java"><button class="btn ghost" onclick="loadGhFile()">Open</button></div><br>
 <textarea id="ghCode" style="height:380px" placeholder="File content…"></textarea><br>
 <div class="row"><input id="commitMsg" placeholder="Commit message"><button class="btn primary" onclick="commitGh()">Commit to GitHub</button></div>
 <pre class="log" id="ghLog"></pre>`},
website(){if(!curProj)curProj=store.projects[0]||newProject('My Website App');const s=curProj.settings;
 $('#main').innerHTML=`<h1>🌐 Website to App</h1><div class="split"><div class="glass card">
 <label>App name</label><input id="wName" value="${esc(s.appName)}" oninput="updWeb()">
 <label>Package</label><input id="wPkg" value="${esc(s.pkg)}" oninput="updWeb()">
 <label>Website URL</label><input id="wUrl" value="${esc(s.url)}" oninput="updWeb()">
 <label>Splash / Theme color</label><input id="wColor" type="color" value="${s.color}" oninput="updWeb()">
 <label><input type="checkbox" checked style="width:auto"> JavaScript</label>
 <label><input type="checkbox" checked style="width:auto"> Pull to refresh</label>
 <label><input type="checkbox" style="width:auto"> Fullscreen</label>
 <label>Permissions</label><div class="row"><label><input type="checkbox" checked style="width:auto"> Internet</label>
 <label><input type="checkbox" style="width:auto"> Camera</label><label><input type="checkbox" style="width:auto"> Location</label>
 <label><input type="checkbox" style="width:auto"> Notifications</label></div>
 <label>Custom CSS (Free)</label><textarea id="wCss" rows="3"></textarea>
 <br><button class="btn primary" onclick="saveWeb()">💾 Save Project</button>
 <button class="btn ghost" onclick="go('build')">🔨 Build APK →</button></div>
 <div class="phone"><div class="splash" id="splash" style="background:${s.color}"><div><div style="font-size:52px">◆</div><h2 id="phName">${esc(s.appName)}</h2><small id="phPkg">${esc(s.pkg)}</small></div></div>
 <iframe id="phFrame" src="${esc(s.url)}"></iframe></div></div>
 <p class="muted">Splash ২ সেকেন্ড পর website খুলবে (preview-তে click করলে)।</p>`;
 $('#splash').onclick=()=>$('#splash').style.display='none'},
build(){$('#main').innerHTML=`<h1>🔨 Build APK — GitHub Actions</h1>
 <p class="muted">সৎ কথা: APK এখানে server-এ বানানো হয় না। তোমার GitHub repo-তে workflow থাকলে সেখান থেকে build trigger হয়, artifact ডাউনলোড করো।</p>
 <div class="glass card"><b>ধাপ:</b> ১) Repo বাছো ২) Workflow বাছো ৩) Build চালাও ৪) Runs দেখো ৫) Artifact (APK/AAB) ডাউনলোড
 <br><br><div class="row"><button class="btn primary" onclick="loadRepos('buildRepo')">Repos লোড</button><select id="buildRepo"></select>
 <button class="btn ghost" onclick="loadWorkflows()">Workflows</button><select id="wfSel"></select></div><br>
 <div class="row"><input id="buildRef" value="main" placeholder="branch"><button class="btn primary" onclick="dispatchBuild()">▶ Build চালাও</button>
 <button class="btn ghost" onclick="loadRuns()">Runs দেখো</button></div><pre class="log" id="buildLog"></pre><div id="runs"></div></div>
 <div class="glass card"><h3>Workflow YAML নমুনা</h3><pre class="log">name: Build APK
on: [workflow_dispatch]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: {distribution: temurin, java-version: 17}
      - run: ./gradlew assembleDebug
      - uses: actions/upload-artifact@v4
        with: {name: app-debug, path: app/build/outputs/apk/debug/*.apk}</pre>
 <button class="btn ghost" onclick="navigator.clipboard.writeText(document.querySelectorAll('.log')[1].textContent);toast('YAML copy হয়েছে')">YAML Copy</button></div>`},
files(){const ps=store.projects;$('#main').innerHTML=`<h1>🗂 File Manager</h1><p class="muted">Browser localStorage-এ থাকে।</p>
<table><tr><th>Project</th><th>Files</th><th>Size</th><th></th></tr>
${ps.map(p=>`<tr><td>${esc(p.name)}</td><td>${Object.keys(p.files).length}</td><td>${(JSON.stringify(p.files).length/1024).toFixed(1)} KB</td>
<td><button class="btn ghost" onclick="openProj(${p.id})">Open</button></td></tr>`).join('')||'<tr><td>কোনো project নেই</td></tr>'}</table>`},
store(){$('#main').innerHTML=`<h1>🛍 Store / Templates — সব FREE</h1><div class="grid">
${templates.map(t=>card(t[0],`${t[1]}<br><b style="color:#34d399">FREE</b><br><br><button class="btn primary" onclick="useTemplate('${t[0]}')">Use Template</button>`)).join('')}</div>`},
wallet(){$('#main').innerHTML=`<h1>👛 Wallet</h1><div class="grid">${card('Balance','<div class="stat">৳0</div>Free plan — কোনো payment লাগবে না')}
${card('bKash / Nagad','এখন বন্ধ। সব feature free, তাই টাকা দেওয়ার দরকার নেই।')}</div>`},
plans(){$('#main').innerHTML=`<h1>⭐ Plans</h1><div class="grid">
${card('FREE — ৳0','✅ সব feature<br>✅ Unlimited projects (browser)<br>✅ Code + GitHub Editor<br>✅ GitHub Actions build<br>✅ Templates free')}
${card('PRO — পরে','এখন দরকার নেই। ভবিষ্যতে চাইলে যোগ করা যাবে।')}</div>`},
push(){$('#main').innerHTML=`<h1>🔔 Push Notifications</h1><div class="glass card">
<p>Firebase ছাড়া আসল push পাঠানো যায় না — এটা সৎ সীমা। পরে Firebase/OneSignal যোগ করলে এখান থেকে title, body, image, link দিয়ে পাঠানো যাবে।</p>
<label>Title</label><input id="pushT" placeholder="নতুন অফার!"><label>Body</label><input id="pushB" placeholder="আজই দেখো">
<br><button class="btn primary" onclick="testPush()">Browser-এ Test Notification</button></div>`},
converter(){$('#main').innerHTML=`<h1>🔐 Secure Converter</h1><p class="muted">Code encode করে লুকাও (obfuscation — 100% সুরক্ষা নয়)।</p>
<textarea id="convIn" rows="8" placeholder="Code paste করো"></textarea><br>
<div class="row"><button class="btn primary" onclick="conv(1)">Encode</button><button class="btn ghost" onclick="conv(0)">Decode</button>
<button class="btn ghost" onclick="navigator.clipboard.writeText($('#convOut').value);toast('Copy হয়েছে')">Copy</button></div><br>
<textarea id="convOut" rows="8"></textarea>`},
icons(){const ic=['🏠','🛒','📰','🎵','🎓','💬','📷','❤️','⭐','🔔','⚙️','👤','🔍','📍','💳','🎮','🍽','✈️','🏥','💰'];
 $('#main').innerHTML=`<h1>🎨 Icon Library</h1><p class="muted">Click করলে copy হবে।</p><div class="iconGrid">
${ic.map(i=>`<div class="glass iconCell" onclick="navigator.clipboard.writeText('${i}');toast('Copy: ${i}')">${i}</div>`).join('')}</div>`},
docs(){$('#main').innerHTML=`<h1>📚 Docs</h1><div class="glass card">
<h3>শুরু করো</h3><p>১) GitHub token দিয়ে ঢোকো ২) Project বানাও বা Website to App-এ URL দাও ৩) Code Editor-এ edit করো ৪) GitHub repo-তে workflow YAML বসাও ৫) Build পেজ থেকে Actions চালিয়ে APK artifact ডাউনলোড করো।</p>
<h3>Token permission</h3><p>Classic token: repo + workflow। Fine-grained: Contents read/write, Actions read/write, Metadata read।</p>
<h3>সীমা</h3><p>Firebase নেই, তাই cloud sync/push/payment নেই। Data browser-এ থাকে — browser data মুছলে project যাবে, তাই Download করে backup রাখো।</p></div>`}
};
function go(p){page=p;render()}
function projGrid(){const ps=store.projects;return ps.length?`<div class="grid">${ps.map(p=>card('📱 '+esc(p.name),
`${p.type} • ${p.created}<br><br><div class="row"><button class="btn primary" onclick="openProj(${p.id})">Open</button>
<button class="btn danger" onclick="delProj(${p.id})">Delete</button></div>`)).join('')}</div>`:'<p class="muted">No projects yet — একটা বানাও।</p>'}
function createProj(){const n=($('#pname')?.value||'').trim()||prompt('Project name?','My App');if(!n)return;curProj=newProject(n);toast('Project তৈরি');go('editor')}
function openProj(id){curProj=store.projects.find(p=>p.id===id);curFile='index.html';go('editor')}
function delProj(id){if(confirm('Delete?')){store.projects=store.projects.filter(p=>p.id!==id);render()}}
function openFile(f){saveCode(false);curFile=f;render()}
function addFile(){const f=prompt('File name (যেমন about.html)');if(f){curProj.files[f]='';saveProj();curFile=f;render()}}
function saveCode(msg=true){const c=$('#code');if(c){curProj.files[curFile]=c.value;saveProj();if(msg)toast('Saved 💾')}}
function runPreview(){saveCode(false);const f=curProj.files;let html=f['index.html']||'';
 html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+(f['style.css']||'')+'</style>')
 .replace('<script src="app.js"><\/script>','<script>'+(f['app.js']||'')+'<\/script>');
 const fr=$('#preview');if(fr)fr.srcdoc=html;const cl=$('#consoleLog');if(cl)cl.textContent='Console: preview updated '+new Date().toLocaleTimeString()}
function downloadZip(){saveCode(false);const blob=new Blob([JSON.stringify(curProj,null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=curProj.name.replace(/\W+/g,'-')+'-project.json';a.click();toast('Project backup download হয়েছে')}
function useTemplate(n){curProj=newProject(n.replace(/^\S+\s/,''),'Template');toast('Template থেকে project তৈরি');go('editor')}
function updWeb(){const s=curProj.settings;s.appName=$('#wName').value;s.pkg=$('#wPkg').value;s.url=$('#wUrl').value;s.color=$('#wColor').value;
 $('#phName').textContent=s.appName;$('#phPkg').textContent=s.pkg;$('#splash').style.background=s.color;$('#phFrame').src=s.url}
function saveWeb(){updWeb();saveProj();toast('Website app settings saved 💾')}
async function loadRepos(selId='repoSel'){const log=$('#ghLog')||$('#buildLog');try{const rs=await GH.repos();ghState.repos=rs;
 const sel=document.getElementById(selId);sel.innerHTML=rs.map(r=>`<option value="${r.full_name}">${r.full_name}</option>`).join('');
 sel.onchange=()=>loadBranches(sel.value);if(rs[0])loadBranches(rs[0].full_name);toast(rs.length+' repos পাওয়া গেছে')}
 catch(e){if(log)log.textContent='Error: '+e.message;toast('GitHub error — token check করো')}}
async function loadBranches(full){const[o,r]=full.split('/');try{const bs=await GH.branches(o,r);
 const sel=$('#branchSel');if(sel)sel.innerHTML=bs.map(b=>`<option>${b.name}</option>`).join('')}catch(e){}}
function repoParts(id='repoSel'){const v=document.getElementById(id)?.value||'';return v.split('/')}
async function loadGhFile(){const[o,r]=repoParts();const ref=$('#branchSel').value,p=$('#ghPath').value.trim();
 try{const f=await GH.fileText(o,r,p,ref);ghState.sha=f.sha;$('#ghCode').value=f.text;$('#ghLog').textContent='Opened '+p+' @ '+ref}
 catch(e){$('#ghLog').textContent='Error: '+e.message}}
async function commitGh(){const[o,r]=repoParts();try{await GH.commit(o,r,$('#ghPath').value.trim(),$('#branchSel').value,$('#ghCode').value,ghState.sha,$('#commitMsg').value);
 toast('Commit হয়ে গেছে ✅');$('#ghLog').textContent='Committed '+new Date().toLocaleString()}catch(e){$('#ghLog').textContent='Error: '+e.message}}
async function loadWorkflows(){const[o,r]=repoParts('buildRepo');try{const w=await GH.workflows(o,r);
 $('#wfSel').innerHTML=w.workflows.map(x=>`<option value="${x.id}">${x.name} (${x.path})</option>`).join('')||'<option>Workflow নেই</option>'}
 catch(e){$('#buildLog').textContent='Error: '+e.message}}
async function dispatchBuild(){const[o,r]=repoParts('buildRepo');try{await GH.dispatch(o,r,$('#wfSel').value,$('#buildRef').value);
 toast('Build শুরু হয়েছে ▶');$('#buildLog').textContent='Dispatched. একটু পর Runs দেখো।'}catch(e){$('#buildLog').textContent='Error: '+e.message}}
async function loadRuns(){const[o,r]=repoParts('buildRepo');try{const d=await GH.runs(o,r);
 $('#runs').innerHTML='<table><tr><th>Run</th><th>Status</th><th>Branch</th><th></th></tr>'+d.workflow_runs.map(x=>
 `<tr><td>#${x.run_number} ${esc(x.name)}</td><td>${x.status} ${x.conclusion||''}</td><td>${x.head_branch}</td>
 <td><a href="${x.html_url}" target="_blank" style="color:#34d399">GitHub-এ দেখো / Artifact</a></td></tr>`).join('')+'</table>'}
 catch(e){$('#buildLog').textContent='Error: '+e.message}}
function conv(enc){const v=$('#convIn').value;$('#convOut').value=enc?btoa(unescape(encodeURIComponent(v))):decodeURIComponent(escape(atob(v.trim())))}
async function testPush(){if(!('Notification'in window))return toast('Browser notification support করে না');
 const p=await Notification.requestPermission();if(p==='granted')new Notification($('#pushT').value||'AppForge',{body:$('#pushB').value});else toast('Permission দাও')}
function toggleAI(){$('#aiBox').classList.toggle('hidden')}
function askAI(){const q=$('#aiInput').value.trim();if(!q)return;let a='Website to App পেজে URL দিয়ে settings save করো, তারপর Build পেজে GitHub Actions চালাও।';
 if(/build|apk/i.test(q))a='Build: repo-তে workflow YAML বসাও → Build পেজ → repo/workflow বাছো → Build চালাও → Runs থেকে artifact ডাউনলোড।';
 if(/token/i.test(q))a='GitHub → Settings → Developer settings → Personal access tokens → repo + workflow permission দিয়ে token বানাও।';
 if(/payment|টাকা|wallet/i.test(q))a='সব free, payment লাগবে না।';
 $('#aiLog').innerHTML+=`<p><b>তুমি:</b> ${esc(q)}</p><p><b>AI:</b> ${a}</p>`;$('#aiInput').value=''}
if(localStorage.getItem('af_user'))enter(localStorage.getItem('af_user'));
