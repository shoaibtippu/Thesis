const fs=require('fs');
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
let cells=[],id=0;const nid=p=>p+(++id);
const F='fontFamily=Helvetica;';
const W=816;
function band(y,h,num,title,rq,col,tint){
  const b=nid('band');
  cells.push(`<mxCell id="${b}" value="${esc(`<b>${num}&nbsp;&nbsp;${title}</b>`)}" style="swimlane;startSize=30;html=1;rounded=1;arcSize=3;align=left;spacingLeft=12;fontSize=14;fontColor=#0F172A;fillColor=${tint};swimlaneFillColor=${tint}33;strokeColor=${col};strokeWidth=1.5;${F}" vertex="1" parent="1"><mxGeometry x="0" y="${y}" width="${W}" height="${h}" as="geometry"/></mxCell>`);
  cells.push(`<mxCell id="${nid('rq')}" value="${rq}" style="rounded=1;arcSize=50;html=1;fillColor=${col};strokeColor=none;fontColor=#FFFFFF;fontStyle=1;fontSize=12;${F}" vertex="1" parent="${b}"><mxGeometry x="${W-92}" y="5" width="80" height="20" as="geometry"/></mxCell>`);
  return b;
}
function box(p,x,y,w,h,icon,col,title,detail,opts={}){
  const b=nid('box');
  const fill=opts.fill||'#FFFFFF', fc=opts.fc||'#0F172A', sc=opts.sc||col;
  const v=`<b style="font-size:13px">${title}</b>`+(detail?`<br><span style="font-size:11.5px">${detail}</span>`:'');
  cells.push(`<mxCell id="${b}" value="${esc(v)}" style="rounded=1;arcSize=8;whiteSpace=wrap;html=1;fillColor=${fill};strokeColor=${sc};fontColor=${fc};verticalAlign=top;spacingTop=${icon?32:8};spacingLeft=6;spacingRight=6;${opts.align?'align='+opts.align+';':''}${F}" vertex="1" parent="${p}"><mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`);
  if(icon) cells.push(`<mxCell id="${nid('ic')}" value="" style="sketch=0;outlineConnect=0;fillColor=${opts.ic||col};strokeColor=none;dashed=0;html=1;aspect=fixed;pointerEvents=1;shape=mxgraph.aws4.${icon};" vertex="1" parent="${b}"><mxGeometry x="${w/2-12}" y="6" width="24" height="24" as="geometry"/></mxCell>`);
  return b;
}
function edge(s,t,o={}){
  cells.push(`<mxCell id="${nid('e')}" value="${o.label?esc(o.label):''}" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;strokeColor=#475569;strokeWidth=1.5;endArrow=block;endFill=1;endSize=5;fontSize=11;fontColor=#334155;labelBackgroundColor=#FFFFFF;${o.dashed?'dashed=1;dashPattern=6 4;':''}${o.st||''}${F}" edge="1" parent="1" source="${s}" target="${t}"><mxGeometry relative="1" as="geometry"${o.geo?o.geo:'/>'}</mxCell>`);
}
const c5=[10,171,332,493,654], w5=152, c4=[10,212,414,616], w4=190, wide=392;
// Phase 1
const C1='#4F46E5',T1='#EEF2FF';
const b1=band(0,158,'1','Data preparation','RQ1–RQ3',C1,T1);
const ds=box(b1,c5[0],40,w5,106,'generic_database',C1,'RBA login dataset','Wiefling et al.<br>31.27 M logins, 4.30 M users');
const au=box(b1,c5[1],40,w5,106,'documents',C1,'Audit, Parquet','RTT and catch-all user ID excluded');
const sa=box(b1,c5[2],40,w5,106,'users',C1,'User-level sampling','all 138 ATO users + 10&thinsp;% of the others');
const pp=box(b1,c5[3],40,w5,106,'gear',C1,'Preprocessing','label <i>y</i> = attack IP or ATO; leakage columns dropped');
const ea=box(b1,c5[4],40,w5,106,'magnifying_glass_2',C1,'Exploratory analysis','novelty, bursts, countries, networks');
edge(ds,au);edge(au,sa);edge(sa,pp);edge(pp,ea);
// Phase 2
const C2='#EA580C',T2='#FFF7ED';
const b2=band(182,262,'2','Risk model','RQ1',C2,T2);
const fe=box(b2,c4[0],40,w4,100,'attributes',C2,'Leakage-free features','37 features in 7 groups: novelty, familiarity, history, velocity, time, context, global rarity');
const sp=box(b2,c4[1],40,w4,100,'event_time_based',C2,'User + time split','users 60/20/20; time cut <i>T</i> = 70th percentile; train before <i>T</i>, val/test after');
const md=box(b2,c4[2],40,w4,100,'sagemaker_model',C2,'Candidate models','logistic regression, random forest, XGBoost, LightGBM, Isolation Forest');
const tu=box(b2,c4[3],40,w4,100,'gear',C2,'Optuna TPE tuning','20–50 trials per model; objective: validation PR-AUC; early stopping');
const fb=box(b2,c4[0],152,w4,98,'documents',C2,'Freeman et al. baseline','Laplace (α = 1) and global-prior (α = 0.1) variants');
const te=box(b2,c4[1],152,wide,98,'magnifying_glass_2',C2,'Test evaluation (test set used once)','ROC-AUC, PR-AUC, recall at 1&thinsp;% and 5&thinsp;% FPR; user-level bootstrap 95&thinsp;% CIs; DeLong and paired bootstrap tests; SHAP; account-takeover-only analysis');
const fm=box(b2,c4[3],152,w4,98,'sagemaker_model',C2,'Final model: XGBoost','highest validation PR-AUC (rule fixed in advance)',{fill:'#FFEDD5'});
edge(b1,b2);edge(fe,sp);edge(sp,md);edge(md,tu);edge(tu,fm);edge(fm,te);edge(fb,te);
// Phase 3
const C3='#CA8A04',T3='#FEFCE8';
const b3=band(468,162,'3','Risk levels','RQ2',C3,T3);
const th=box(b3,c4[3],40,w4,110,'alarm',C3,'Thresholds','<i>T</i><sub>low</sub> = P95, <i>T</i><sub>high</sub> = P99 of genuine validation scores');
const rl=box(b3,c4[1],40,wide,110,'alarm',C3,'Risk levels (score <i>s</i> of the final model)','<span style="color:#15803D"><b>RISKLOW</b></span>: <i>s</i> &lt; <i>T</i><sub>low</sub><br><span style="color:#B45309"><b>RISKMEDIUM</b></span>: <i>T</i><sub>low</sub> ≤ <i>s</i> &lt; <i>T</i><sub>high</sub><br><span style="color:#B91C1C"><b>RISKHIGH</b></span>: <i>s</i> ≥ <i>T</i><sub>high</sub>');
const se=box(b3,c4[0],40,w4,110,'magnifying_glass_2',C3,'Sensitivity analysis','<i>T</i><sub>low</sub>: P90 / P95 / P97.5<br><i>T</i><sub>high</sub>: P99 / P99.5');
edge(fm,th,{st:'exitX=0.3;exitY=1;entryX=0.3;entryY=0;'});edge(th,rl);edge(rl,se);
// Phase 4
const C4='#0D9488',T4='#F0FDFA';
const b4=band(654,370,'4','Risk-adaptive CP-ABE','RQ2',C4,T4);
const sy=box(b4,c4[0],40,w4,138,'users',C4,'Synthea patients','1,000 living patients (seed 42); 5 departments; one record per encounter and tier');
const pol=`<table style="font-size:11.5px;margin:auto;text-align:left" cellpadding="1"><tr><td><b>Routine</b></td><td>(DOCTOR or NURSE) and DEPT and (RISKLOW or RISKMEDIUM)</td></tr><tr><td><b>Sensitive</b></td><td>DOCTOR and DEPT and RISKLOW</td></tr><tr><td><b>Restricted</b></td><td>DOCTOR and DEPT and RISKLOW and ONSITE</td></tr></table><span style="font-size:11px;color:#475569">restricted = mental health, HIV, substance use</span>`;
const po=box(b4,c4[1],40,wide,138,'permissions',C4,'Record tiers and CP-ABE policies',pol);
const lg=box(b4,c4[3],40,w4,138,'user',C4,'Login (test data)','XGBoost score → risk level; ONSITE if login ASN = user’s most frequent earlier ASN');
const st=box(b4,c4[0],190,w4,90,'generic_database',C4,'Encrypted SQLite store','49,861 records by tier and department');
const hy=box(b4,c4[1],190,wide,90,'encrypted_data',C4,'HybridABEnc encryption','AES-128-CBC + HMAC-SHA256 for the record; CP-ABE (BSW07, group SS512) for the AES key');
const sk=box(b4,c4[3],190,w4,90,'data_encryption_key',C4,'Session key','role + department + risk level; + ONSITE only at RISKLOW',{fill:'#134E4A',fc:'#FFFFFF',sc:'#134E4A',ic:'#FFFFFF'});
const ev=box(b4,10,294,796,64,'',C4,'RQ2 evaluation on test logins','attack block rate and false-challenge rate per tier; static CP-ABE vs RBA-only vs risk-adaptive CP-ABE; credential-misuse simulation (3,000 victims; easy / medium / hard); real-decryption check',{fill:'#CCFBF1'});
edge(th,lg,{dashed:1,label:'reused at every login',st:'exitX=0.3;exitY=1;entryX=0.3;entryY=0;labelBackgroundColor=none;',geo:' x="-0.37"><mxPoint as="offset" x="-62" y="0"/></mxGeometry>'});
edge(sy,po);edge(po,hy);edge(hy,st);edge(lg,sk);edge(st,ev,{st:'exitX=0.5;exitY=1;entryX=0.119;entryY=0;'});edge(sk,ev,{st:'exitX=0.5;exitY=1;entryX=0.881;entryY=0;'});
// Phase 5
const C5='#9333EA',T5='#FAF5FF';
const b5=band(1048,158,'5','Overhead','RQ3',C5,T5);
const o1=box(b5,c5[0],40,w5,106,'data_encryption_key',C5,'CP-ABE operations','KeyGen, Encrypt, Decrypt at 5–30 attributes; 30 timed runs');
const o2=box(b5,c5[1],40,w5,106,'permissions',C5,'Static vs risk-adaptive','policies with and without the risk attribute');
const o3=box(b5,c5[2],40,w5,106,'event_time_based',C5,'Key reissue cost','level changes between consecutive logins');
const o4=box(b5,c5[3],40,w5,106,'alarm',C5,'End-to-end latency','200 test logins; key authority vs device side');
const o5=box(b5,c5[4],40,w5,106,'documents',C5,'Key and ciphertext sizes','bytes vs number of attributes');
edge(ev,b5,{st:'exitX=0.5;exitY=1;entryX=0.5;entryY=0;'});
const rs=nid('res');cells.push(`<mxCell id="${rs}" value="&lt;b&gt;Results: Chapter 4&lt;/b&gt;" style="rounded=1;arcSize=30;html=1;fillColor=#0F172A;strokeColor=none;fontColor=#FFFFFF;fontSize=14;${F}" vertex="1" parent="1"><mxGeometry x="318" y="1230" width="180" height="38" as="geometry"/></mxCell>`);
edge(b5,rs);
const xml=`<mxfile host="drawio"><diagram id="fig31" name="Figure 3.1 Methodology"><mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells.join('')}</root></mxGraphModel></diagram></mxfile>`;
fs.writeFileSync(process.argv[2],xml);
