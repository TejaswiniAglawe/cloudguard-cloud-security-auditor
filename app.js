const sampleConfig = {
  "provider": "Demo Cloud",
  "resources": [
    {"id":"bucket-prod-assets","type":"storage_bucket","public_access":true,"encryption_enabled":false,"logging_enabled":false},
    {"id":"sg-admin-access","type":"security_group","ingress":[{"port":22,"source":"0.0.0.0/0"},{"port":443,"source":"0.0.0.0/0"}]},
    {"id":"db-customer-prod","type":"database","publicly_accessible":true,"encryption_enabled":true},
    {"id":"role-app-admin","type":"iam_policy","actions":["*"],"resources":["*"]},
    {"id":"bucket-backups","type":"storage_bucket","public_access":false,"encryption_enabled":true,"logging_enabled":true},
    {"id":"sg-private-api","type":"security_group","ingress":[{"port":443,"source":"10.0.0.0/16"}]}
  ]
};
let latestFindings = [];

function scan(config) {
  if (!config || !Array.isArray(config.resources)) throw new Error('JSON must contain a "resources" array.');
  const findings = [];
  const add = (severity,title,resource,description,remediation) => findings.push({severity,title,resource,description,remediation});
  config.resources.forEach(r => {
    const id = String(r.id || 'unnamed-resource');
    const type = String(r.type || '').toLowerCase();
    if (type === 'storage_bucket' || type === 's3_bucket' || type === 'bucket') {
      if (r.public_access === true || r.public_read === true)
        add('Critical','Storage bucket allows public access',id,'The bucket is configured to allow public access. Unintended exposure may disclose stored data.','Disable public access and enable the provider’s block-public-access controls. Grant access only to required identities.');
      if (r.encryption_enabled === false)
        add('High','Storage encryption is disabled',id,'Data stored in this bucket is not marked as encrypted at rest.','Enable server-side encryption using a managed key or customer-managed key, according to your security policy.');
      if (r.logging_enabled === false)
        add('Medium','Storage access logging is disabled',id,'Access activity for this storage resource may not be available for investigation.','Enable access logging and send logs to a protected, separate logging destination.');
    }
    if (type === 'security_group' || type === 'firewall' || type === 'network_rule') {
      (r.ingress || r.rules || []).forEach(rule => {
        const port = Number(rule.port);
        const source = String(rule.source || rule.cidr || '');
        if (source === '0.0.0.0/0' && [22,3389].includes(port)) {
          const service = port === 22 ? 'SSH' : 'RDP';
          add('Critical',`${service} exposed to the public internet`,id,`Inbound port ${port} (${service}) accepts traffic from 0.0.0.0/0. This exposes remote administration to the internet.`,'Restrict the source to a trusted VPN or specific administrator IP ranges. Avoid exposing management ports publicly.');
        } else if (source === '0.0.0.0/0' && port !== 80 && port !== 443) {
          add('High','Unrestricted inbound network port',id,`Port ${port} accepts traffic from any IPv4 address (0.0.0.0/0).`,'Restrict the source CIDR and port range to the minimum required by the application.');
        }
      });
    }
    if (type === 'database' || type === 'rds_instance') {
      if (r.publicly_accessible === true || r.public_access === true)
        add('Critical','Database is publicly accessible',id,'The database is configured for public connectivity, increasing its exposure to unauthorized access attempts.','Disable public accessibility and place the database in private subnets. Use controlled application access.');
      if (r.encryption_enabled === false)
        add('High','Database encryption is disabled',id,'Database storage is not marked as encrypted at rest.','Enable encryption at rest and review key access permissions.');
    }
    if (type === 'iam_policy' || type === 'iam_role') {
      const actions = r.actions || [];
      const resources = r.resources || [];
      if (actions.includes('*') || resources.includes('*'))
        add('High','Overly permissive IAM policy',id,'The policy includes wildcard actions or resources, which may grant broader permissions than required.','Apply least privilege: specify only necessary actions and resource ARNs. Review and remove unused permissions.');
    }
    if (r.logging_enabled === false && !['storage_bucket','s3_bucket','bucket'].includes(type))
      add('Medium','Resource logging is disabled',id,'Logging is explicitly disabled for this resource.','Enable relevant audit or diagnostic logs and protect them from alteration.');
  });
  return findings;
}
function setText(id,value){document.getElementById(id).textContent=value;}
function render(config) {
  latestFindings = scan(config);
  const counts = Object.fromEntries(['Critical','High','Medium','Low'].map(s=>[s,latestFindings.filter(f=>f.severity===s).length]));
  setText('scannedCount',config.resources.length);
  setText('criticalCount',counts.Critical);
  setText('highCount',counts.High);
  const deductions = counts.Critical*20 + counts.High*10 + counts.Medium*5 + counts.Low*2;
  setText('score',Math.max(0,100-deductions));
  document.getElementById('emptyState').style.display='none';
  document.getElementById('exportBtn').disabled=false;
  renderFindings();
}
function renderFindings() {
  const filter=document.getElementById('severityFilter').value;
  const list=document.getElementById('findingsList');
  const shown=latestFindings.filter(f=>filter==='all'||f.severity===filter);
  list.innerHTML='';
  if(!shown.length){list.innerHTML='<div class="no-results">No findings for this filter. Great work!</div>';return;}
  shown.forEach(f=>{
    const el=document.createElement('article');el.className='finding';
    const top=document.createElement('div');top.className='finding-top';
    const h=document.createElement('h3');h.textContent=f.title;
    const badge=document.createElement('span');badge.className='severity '+f.severity.toLowerCase();badge.textContent=f.severity;
    top.append(h,badge);
    const resource=document.createElement('div');resource.className='resource';resource.textContent='RESOURCE: '+f.resource;
    const desc=document.createElement('p');desc.textContent=f.description;
    const remedy=document.createElement('div');remedy.className='remedy';remedy.textContent='RECOMMENDATION: '+f.remediation;
    el.append(top,resource,desc,remedy);list.append(el);
  });
}
document.getElementById('demoBtn').addEventListener('click',()=>{try{render(sampleConfig);}catch(e){alert(e.message);}});
document.getElementById('fileInput').addEventListener('change',async e=>{
  const file=e.target.files[0];if(!file)return;
  try{const config=JSON.parse(await file.text());render(config);}
  catch(err){alert('Could not scan this file: '+err.message);}
  e.target.value='';
});
document.getElementById('severityFilter').addEventListener('change',renderFindings);
document.getElementById('exportBtn').addEventListener('click',()=>{
  const report={tool:'CloudGuard Educational Auditor',generated_at:new Date().toISOString(),note:'Demo analysis of supplied JSON only; not a live cloud account scan.',summary:{resources_scanned:Number(document.getElementById('scannedCount').textContent),findings:latestFindings.length},findings:latestFindings};
  const blob=new Blob([JSON.stringify(report,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='cloudguard-security-report.json';a.click();URL.revokeObjectURL(url);
});
