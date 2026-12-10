const fs=require('fs');const out=process.argv[2];
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const F='fontFamily=Helvetica;';
const P={blue:['#2563EB','#EFF6FF'],green:['#16A34A','#F0FDF4'],purple:['#7C3AED','#F5F3FF'],orange:['#EA580C','#FFF7ED'],amber:['#D97706','#FFFBEB'],red:['#DC2626','#FEF2F2'],teal:['#0D9488','#F0FDFA'],slate:['#475569','#F1F5F9']};
let cells,n;
const start=()=>{cells=[];n=0};const id=p=>p+(++n);
const add=(v,style,x,y,w,h,parent='1')=>{const i=id('c');cells.push(`<mxCell id="${i}" value="${esc(v)}" style="${style}html=1;${F}" vertex="1" parent="${parent}"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`);return i};
const text=(v,x,y,w,h,o='')=>add(v,`text;whiteSpace=wrap;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;fontColor=#0F172A;${o}`,x,y,w,h);
const icon=(name,col,x,y,s,parent)=>add('',`sketch=0;outlineConnect=0;fillColor=${col};strokeColor=none;aspect=fixed;pointerEvents=1;shape=mxgraph.aws4.${name};`,x,y,s,s,parent);
const tile=(name,c,x,y,s,parent)=>{const t=add('',`rounded=1;arcSize=22;fillColor=${c[1]};strokeColor=none;`,x,y,s,s,parent);icon(name,c[0],s*0.2,s*0.2,s*0.6,t);return t};
const pill=(v,c,x,y,w=46,h=20)=>add(`<b>${v}</b>`,`rounded=1;arcSize=50;fillColor=${c[0]};strokeColor=none;fontColor=#FFFFFF;fontSize=${h>23?15:h>20?13:11};`,x,y,w,h);
// card with icon on the left
function cardL(c,x,y,w,h,ic,title,sub,o={}){
  const b=add(`<b style="font-size:${o.tf||15}px">${title}</b>`+(sub?`<br><span style="font-size:${o.sf||12}px;color:#475569">${sub}</span>`:''),`rounded=1;arcSize=10;whiteSpace=wrap;fillColor=${o.fill||'#FFFFFF'};strokeColor=${c[0]};strokeWidth=1.5;align=left;verticalAlign=middle;spacingLeft=${(o.ts||52)+22};spacingRight=8;fontColor=#0F172A;`,x,y,w,h);
  tile(ic,c,12,(h-(o.ts||52))/2,o.ts||52,b);return b}
// card with icon on top
function cardT(c,x,y,w,h,ic,title,sub,o={}){
  const b=add(`<b style="font-size:${o.tf||14}px">${title}</b>`+(sub?`<br><span style="font-size:${o.sf||11.5}px;color:#475569">${sub}</span>`:''),`rounded=1;arcSize=8;whiteSpace=wrap;fillColor=${o.fill||'#FFFFFF'};strokeColor=${c[0]};strokeWidth=1.5;verticalAlign=top;spacingTop=58;spacingLeft=6;spacingRight=6;fontColor=#0F172A;`,x,y,w,h);
  tile(ic,c,w/2-22,10,44,b);return b}
function edge(s,t,o={}){const i=id('e');cells.push(`<mxCell id="${i}" value="${esc(o.label||'')}" style="${o.orth===false?'':'edgeStyle=orthogonalEdgeStyle;rounded=1;'}html=1;strokeColor=${o.col||'#334155'};strokeWidth=${o.sw||1.6};endArrow=block;endFill=1;endSize=6;fontSize=${o.fs||12};fontColor=#334155;labelBackgroundColor=#FFFFFF;${o.dashed?'dashed=1;dashPattern=6 4;':''}${o.st||''}${F}" edge="1" parent="1" source="${s}" target="${t}"><mxGeometry relative="1" as="geometry">${o.off?`<mxPoint as="offset" x="${o.off[0]}" y="${o.off[1]}"/>`:''}</mxGeometry></mxCell>`);return i}
const save=f=>fs.writeFileSync(`${out}/${f}.drawio`,`<mxfile host="drawio"><diagram id="${f}" name="${f}"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells.join('')}</root></mxGraphModel></diagram></mxfile>`);

/* ---------- Figure 3.1: conceptual model ---------- */
start();
const hdr=(v,c,x,y,w)=>text(`<b>${v}</b>`,x,y,w,22,`fontSize=18;fontColor=${c[0]};align=left;`);
hdr("Input",P.green,2,150,120);
const L=cardL(P.green,0,174,270,112,"user","Clinician login","credential and login context: IP, network, device, time",{tf:19,sf:14.5,ts:52});
hdr("Risk assessment",P.blue,332,6,220);pill("RQ1",P.blue,500,7,52,22);
const T=cardL(P.blue,330,30,270,112,"sagemaker_model","ML risk model","scores each login as Low, Medium or High risk",{tf:19,sf:14.5,ts:52});
hdr("Outcome",P.purple,662,150,100);pill("RQ2",P.purple,756,151,52,22);
const R=cardL(P.purple,660,174,270,112,"encrypted_data","Patient data access","CP-ABE opens only the records the session key allows",{tf:19,sf:14.5,ts:52});
hdr("Access policy",P.orange,332,342,220);
const B=cardL(P.orange,330,366,270,112,"permissions","Record sensitivity","Routine, Sensitive and Restricted records, each with its own policy",{tf:19,sf:14.5,ts:52});
edge(L,T,{orth:false,fs:15,st:"exitX=0.75;exitY=0;exitDx=0;exitDy=0;entryX=0;entryY=0.5;entryDx=0;entryDy=0;",label:"login context",off:[-34,-4]});
edge(T,R,{orth:false,fs:15,st:"exitX=1;exitY=0.5;exitDx=0;exitDy=0;entryX=0.75;entryY=0;entryDx=0;entryDy=0;",label:"risk level written into<br>the CP-ABE session key",off:[58,-14]});
edge(L,R,{orth:false,fs:15,label:"role + department",col:"#94A3B8"});
edge(B,R,{orth:false,fs:15,dashed:1,st:"exitX=1;exitY=0.5;exitDx=0;exitDy=0;entryX=0.75;entryY=1;entryDx=0;entryDy=0;",label:"sets the risk level<br>each tier needs",off:[60,10]});
pill("RQ3",P.slate,640,30,52,22);text("extra cost of<br>risk-aware keys",696,24,160,36,"fontSize=14;fontColor=#475569;align=left;");
save("fig_conceptual");


/* ---------- Figure 3.1: methodology overview ---------- */
start();
const lane=(t,c,y,h)=>add(`<b>${t}</b>`,`swimlane;startSize=36;rounded=1;arcSize=3;align=left;spacingLeft=14;fontSize=17;fontColor=${c[0]};fillColor=${c[1]};swimlaneFillColor=${c[1]};strokeColor=${c[0]};strokeWidth=1.5;`,0,y,960,h);
const ov=(c,i,y,ic,t,sub)=>cardT(c,20+i*235,y,200,138,ic,t,sub,{tf:16,sf:13.5});
lane("A  Risk assessment (machine learning)",P.blue,0,206);
const a1=ov(P.blue,0,52,"generic_database","Login data","31 M synthesised logins; sampled, cleaned, split by user and time");
const a2=ov(P.blue,1,52,"attributes","Features","37 features in 7 groups from each user’s history");
const a3=ov(P.blue,2,52,"sagemaker_model","Risk model","5 ML models vs Freeman baseline; XGBoost selected");
const a4=ov(P.blue,3,52,"alarm","Risk level","score → Low, Medium or High (P95 / P99 cut-offs)");
const LB=lane("B  Access control (CP-ABE)",P.teal,246,206);
const b1=ov(P.teal,0,298,"users","Patient records","Synthea: 1,000 patients in 5 departments");
const b2=ov(P.teal,1,298,"permissions","Tiers and policies","Routine, Sensitive, Restricted; each needs a risk level");
const b3=ov(P.teal,2,298,"encrypted_data","Encryption","AES for the record, CP-ABE (BSW07) for its key");
const b4=ov(P.teal,3,298,"data_encryption_key","Session key","role + department + risk level decides what decrypts",{});
[[a1,a2],[a2,a3],[a3,a4],[b1,b2],[b2,b3],[b3,b4]].forEach(([x,y])=>edge(x,y));
edge(a4,b4,{label:"risk level",fs:14,st:"exitX=0.5;exitY=1;entryX=0.5;entryY=0;"});
const C=lane("C  Evaluation",P.slate,492,140);
const ev=(i,ic,t,sub)=>cardL(P.slate,20+i*313,540,294,78,ic,t,sub,{tf:15.5,sf:13,ts:46});
ev(0,"magnifying_glass_2","RQ1 · Detection","XGBoost vs Freeman baseline on test logins");
ev(1,"permissions","RQ2 · Misuse prevention","attacks blocked vs genuine users challenged");
ev(2,"event_time_based","RQ3 · Overhead","key generation, decryption, latency, reissue");
edge(LB,C,{st:"exitX=0.5;exitY=1;entryX=0.5;entryY=0;"});
save("fig_overview");


/* ---------- Figure 3.2: system model ---------- */
start();
const st=(k,t)=>`<span style="background-color:#0F172A;color:#FFFFFF;font-weight:bold;border-radius:9px;padding:1px 6px;">${k}</span>&nbsp;${t}`;
const so={tf:20,sf:16,ts:58};
const dev=cardL(P.green,0,210,290,124,"user","IoMT device / client","clinician, or an attacker with a stolen credential",so);
const lsv=cardL(P.blue,380,30,290,124,"sagemaker_model","Login service","checks the credential, scores the login, sets the risk level",so);
const kau=cardL(P.purple,850,30,290,124,"data_encryption_key","Key authority","holds the CP-ABE master key, issues session keys",so);
const sto=cardL(P.slate,380,410,290,124,"generic_database","Encrypted record store","serves ciphertexts only, never keys or plaintext",so);
pill("trusted",P.blue,588,2,82,24);pill("trusted",P.purple,1058,2,82,24);pill("untrusted",P.slate,574,382,96,24);
edge(dev,lsv,{fs:16,st:"exitX=0.5;exitY=0;entryX=0;entryY=0.5;",label:st("1","credential + login context"),off:[0,-12]});
edge(lsv,kau,{fs:16,label:st("2","role, department,<br>risk level (+ ONSITE)")});
edge(kau,dev,{fs:16,st:"exitX=0.5;exitY=1;entryX=1;entryY=0.3;",label:st("3","session key"),off:[0,0]});
edge(dev,sto,{fs:16,st:"exitX=1;exitY=0.75;entryX=0;entryY=0.3;",label:st("4","request record")});
edge(sto,dev,{fs:16,st:"exitX=0;exitY=0.7;entryX=0.5;entryY=1;",label:st("5","ciphertext")});
text("The device decrypts locally; it fails if the key’s attributes do not satisfy the record’s policy.",720,430,420,70,"fontSize=16;fontColor=#475569;align=left;");
save("fig_system");

/* ---------- Data preparation ---------- */
start();
const steps=[['generic_database','RBA login dataset','31.27 M logins<br>4.30 M users, 2020–21'],['magnifying_glass_2','Audit','catch-all user ID and<br>RTT column removed'],['users','User sampling','10 % of users + all<br>account-takeover users'],['gear','Cleaning and labels','attack = attack IP<br>or account takeover'],['event_time_based','User + time split','split by user, then<br>by a time cut <i>T</i>']];
let prev=null,ids=[];steps.forEach((s,i)=>{const b=cardT(P.blue,i*168,0,148,128,...s);if(prev)edge(prev,b);prev=b;ids.push(b)});
const seg=(v,c,x,w)=>add(v,`rounded=1;arcSize=12;whiteSpace=wrap;fillColor=${c[1]};strokeColor=${c[0]};strokeWidth=1.5;fontColor=#0F172A;fontSize=12;`,x,172,w,58);
const grp=add("","rounded=1;arcSize=8;fillColor=#F8FAFC;strokeColor=#CBD5E1;dashed=1;",-8,162,800,76);
const s1=seg('<b>Training · 60 % of users</b><br><span style="color:#475569">logins before <i>T</i> · 723,539 logins</span>',P.blue,0,456);
seg('<b>Validation · 20 %</b><br><span style="color:#475569">logins after <i>T</i></span>',P.amber,468,152);
const s3=seg('<b>Test · 20 %</b><br><span style="color:#475569">logins after <i>T</i></span>',P.purple,632,152);
edge(ids[4],grp,{st:'exitX=0.5;exitY=1;entryX=0.94;entryY=0;'});
text('Earlier logins of every user are kept as history for the features but are not scored.',0,244,784,22,'fontSize=11.5;fontColor=#475569;');
save('fig_dataprep');

/* ---------- Feature engineering ---------- */
start();
const inp=cardL(P.green,0,92,190,96,'user','Login + user history','this login and the<br>user’s earlier logins',{tf:14,sf:11.5,ts:46});
const box=add('',`rounded=1;arcSize=4;fillColor=#F8FAFC;strokeColor=#CBD5E1;`,236,0,436,280);
text('<b>7 feature groups</b>',236,6,436,22,'fontSize=14;');
const groups=[['Novelty','10','first time this country, IP, browser or device'],['Familiarity','8','how often this country, ASN, device was seen'],['History','5','number of logins, time since last, failures'],['Velocity','4','logins in the last hour or day, per user and IP'],['Time','4','hour of day, weekday'],['Context','3','missing location, mobile device'],['Global rarity','3','how rare the country, ASN, browser is overall']];
groups.forEach((g,i)=>{const col=i%2,row=Math.floor(i/2);const x=250+col*212,y=36+row*60;const w=(i===6)?408:200;const xx=(i===6)?250:x;
  const c=add(`<b style="font-size:12.5px">${g[0]}</b><br><span style="font-size:11px;color:#475569">${g[2]}</span>`,`rounded=1;arcSize=14;whiteSpace=wrap;fillColor=#FFFFFF;strokeColor=${P.orange[0]};align=left;spacingLeft=40;spacingRight=4;fontColor=#0F172A;`,xx,y,w,50,'1');
  add(`<b>${g[1]}</b>`,`ellipse;fillColor=${P.orange[1]};strokeColor=${P.orange[0]};fontColor=${P.orange[0]};fontSize=12;`,8,11,28,28,c);});
const outp=cardL(P.blue,718,92,190,96,'attributes','37 features','one numeric vector<br>per login → risk model',{tf:14,sf:11.5,ts:46});
edge(inp,box);edge(box,outp);
save('fig_features');

/* ---------- Risk scoring models ---------- */
start();
const tr=cardT(P.blue,0,40,140,128,'generic_database','Training logins','723,539 logins<br>7.7 % attacks');
const mbox=add('',`rounded=1;arcSize=6;fillColor=${P.orange[1]};strokeColor=${P.orange[0]};strokeWidth=1.5;`,176,0,180,208);
text('<b>Candidate models</b>',176,4,180,22,'fontSize=13.5;');
['Logistic regression','Random forest','XGBoost','LightGBM','Isolation Forest'].forEach((m,i)=>add(m,`rounded=1;arcSize=30;fillColor=#FFFFFF;strokeColor=${P.orange[0]};fontSize=12;fontColor=#0F172A;`,190,32+i*34,152,26));
const tu=cardT(P.purple,392,40,140,128,'gear','Optuna tuning','50 trials, objective:<br>validation PR-AUC');
const se=cardT(P.green,568,40,140,128,'sagemaker_model','Selected model','XGBoost, highest<br>validation PR-AUC',{fill:'#F0FDF4'});
const te=cardT(P.slate,744,40,140,128,'magnifying_glass_2','Test set','used once:<br>ROC-AUC, PR-AUC');
const bl=cardL(P.slate,176,236,532,62,'documents','Baseline: Freeman et al. statistical RBA model','Laplace and global-prior variants, compared on the same test logins',{tf:13.5,sf:11.5,ts:40});
edge(tr,mbox);edge(mbox,tu);edge(tu,se);edge(se,te);edge(bl,te,{st:'exitX=1;exitY=0.5;entryX=0.5;entryY=1;'});
save('fig_models');

/* ---------- Risk levels ---------- */
start();
const sc=cardL(P.blue,0,40,200,92,'sagemaker_model','Risk score','XGBoost output,<br>higher = more likely attack',{tf:14,sf:11.5,ts:46});
const bar=(x,w,c,t,s)=>add(`<b style="font-size:14px">${t}</b><br><span style="font-size:11.5px">${s}</span>`,`rounded=0;whiteSpace=wrap;fillColor=${c[1]};strokeColor=${c[0]};strokeWidth=1.5;fontColor=${c[0]};`,x,40,w,92);
const lo=bar(250,300,P.green,'Low','routine + sensitive records');
bar(550,165,P.amber,'Medium','routine records only');
bar(715,165,P.red,'High','no access,<br>re-authenticate');
edge(sc,lo);
const tick=(x,l)=>{add('',`line;strokeColor=#0F172A;strokeWidth=2;direction=south;`,x-1,28,2,116);text(l,x-90,146,180,40,'fontSize=11.5;fontColor=#0F172A;');};
tick(550,'<b>T<sub>low</sub></b> = 95th percentile<br>of genuine logins');tick(715,'<b>T<sub>high</sub></b> = 99th percentile<br>of genuine logins');
text('<i>score →</i>',250,8,630,20,'fontSize=11.5;fontColor=#475569;align=right;');
save('fig_risklevels');

/* ---------- Access matrix ---------- */
start();
const tiers=[['permissions',P.green,'Routine','vital signs'],['documents',P.amber,'Sensitive','diagnoses, medications'],['encrypted_data',P.red,'Restricted','mental health, HIV, substance use']];
text('<b>Doctor’s session key</b>',0,30,190,44,'fontSize=13;fontColor=#475569;');
tiers.forEach((t,i)=>cardL(t[1],200+i*230,0,220,74,t[0],t[2],t[3],{tf:14,sf:11,ts:42}));
const levels=[['Low',P.green,['✓','✓','✓ if on site']],['Medium',P.amber,['✓','✗','✗']],['High',P.red,['✗','✗','✗']]];
levels.forEach((l,r)=>{const y=90+r*62;
  const k=add(`<b>${l[0]} risk</b>`,`rounded=1;arcSize=14;whiteSpace=wrap;fillColor=${l[1][1]};strokeColor=${l[1][0]};strokeWidth=1.5;fontColor=#0F172A;fontSize=14;align=left;spacingLeft=52;`,0,y,190,52);
  icon('data_encryption_key',l[1][0],14,10,32,k);
  l[2].forEach((v,c)=>{const ok=v.startsWith('✓');add(`<b>${v}</b>`,`rounded=1;arcSize=14;fillColor=${ok?'#DCFCE7':'#F1F5F9'};strokeColor=none;fontColor=${ok?'#15803D':'#94A3B8'};fontSize=${v.length>2?14:20};`,200+c*230,y,220,52)});});
text('Nurses’ keys open routine records only. A key opens a record only if its role and department also match the record’s policy.',0,282,890,22,'fontSize=11.5;fontColor=#475569;');
save('fig_access');
