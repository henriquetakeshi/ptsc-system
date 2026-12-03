import { createInterface } from 'node:readline/promises';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import nextEnv from '@next/env';
const args=process.argv.slice(2), option=name=>{const i=args.indexOf(name);return i<0?undefined:args[i+1];};
if(args.includes('--help')){console.log('npm run meet:access -- --url https://ptsc.joyful.com.br --email <admin> [--session-file <private cookie file>] [--apply --approval-reference <authorization reference>]');process.exit(0);}
nextEnv.loadEnvConfig(process.cwd(),true,{info(){},error(){}});
const apply=args.includes('--apply'),approval=option('--approval-reference'),base=new URL(option('--url')??process.env.APP_ORIGIN??'https://ptsc.joyful.com.br');
if(!['https://ptsc.joyful.com.br',process.env.APP_ORIGIN].includes(base.origin)||base.pathname!=='/'||base.username||base.password)throw Error('UNEXPECTED_ORIGIN');
if(apply&&(!approval||approval.length<5))throw Error('APPROVAL_REFERENCE_REQUIRED');
let cookie;
if(option('--session-file'))cookie=(await readFile(option('--session-file'),'utf8')).trim();
else{
 const email=option('--email');if(!email)throw Error('ADMIN_EMAIL_REQUIRED');
 const rl=createInterface({input:process.stdin,output:process.stdout});const password=await rl.question('Senha administrativa (terminal privado): ');rl.close();
 const login=await fetch(new URL('/api/auth/staff-login',base),{method:'POST',headers:{Origin:base.origin,'Content-Type':'application/json'},body:JSON.stringify({email,password}),redirect:'error'});
 cookie=login.headers.get('set-cookie')?.match(/ptsc_session=[^;]+/)?.[0];if(!login.ok||!cookie)throw Error('ADMIN_LOGIN_FAILED');
}
if(!/^ptsc_session=[A-Za-z0-9._~-]+$/.test(cookie))throw Error('INVALID_SESSION_FILE');
const call=async(body)=>{const r=await fetch(new URL('/api/ptsc/meet-access',base),{method:body?'POST':'GET',headers:{Cookie:cookie,Origin:base.origin,...body?{'Content-Type':'application/json'}:{}},...body?{body:JSON.stringify(body)}:{},redirect:'error',signal:AbortSignal.timeout(90000)});const data=await r.json();if(!r.ok)return {status:'failed',code:data.error??'HTTP_'+r.status,checkedAt:new Date().toISOString()};return data;};
const directory=new URL('../.tmp/meet-access/'+randomUUID()+'/',import.meta.url);await mkdir(directory,{recursive:true});
const rows=[],processed=new Set();
for(let sweep=0;sweep<(apply?3:1);sweep++){
 const meetings=await call();if(!Array.isArray(meetings))throw Error(meetings.code??'LIST_FAILED');
 const pending=meetings.filter(m=>!processed.has(m.meetingId+':'+m.revision));if(!pending.length)break;
 for(const m of pending){const result=await call({meetingId:m.meetingId,expectedRevision:m.revision,dryRun:!apply,...apply?{approvalReference:approval}:{}});rows.push({...m,...result});processed.add(m.meetingId+':'+m.revision);await writeFile(new URL('report.private.json',directory),JSON.stringify({at:new Date().toISOString(),apply,approval,rows},null,2));}
}
const verification=[];
if(apply){const final=await call();if(!Array.isArray(final))throw Error('FINAL_LIST_FAILED');for(const m of final)verification.push({...m,...await call({meetingId:m.meetingId,expectedRevision:m.revision,dryRun:true})});}
const summary={at:new Date().toISOString(),apply,processed:rows.length,alreadyOpen:rows.filter(r=>r.status==='already_open').length,wouldUpdate:rows.filter(r=>r.status==='would_update').length,updated:rows.filter(r=>r.status==='updated').length,failures:rows.filter(r=>r.status==='failed').length,verifiedOpen:verification.filter(r=>r.status==='already_open').length,finalUnconfirmed:verification.filter(r=>r.status!=='already_open').length};
await writeFile(new URL('report.private.json',directory),JSON.stringify({summary,approval,rows,verification},null,2));await writeFile(new URL('summary.json',directory),JSON.stringify(summary,null,2));console.log(JSON.stringify(summary));if(summary.failures||summary.finalUnconfirmed)process.exitCode=1;
