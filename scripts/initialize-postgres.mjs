import { createHash } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import nextEnv from '@next/env';
import { neon } from '@neondatabase/serverless';
const run=process.argv.slice(2);
if(run.length!==1||run[0]!=='--run'){console.log('Usage: node scripts/initialize-postgres.mjs --run. Creates only the PTSC coordination schema in the configured database; no business integrations or gate changes.');process.exit(run.length?1:0);}
nextEnv.loadEnvConfig(process.cwd(),true,{info(){},error(){}});
const report={at:new Date().toISOString(),passed:false,businessWrites:0,messagesSent:false,gatesChanged:false};
try{
const url=new URL(process.env.PTSC_COORD_DATABASE_URL);if(!url.hostname.endsWith('.neon.tech')||!['require','verify-full'].includes(url.searchParams.get('sslmode')))throw Error('INVALID_DATABASE');
const sql=neon(process.env.PTSC_COORD_DATABASE_URL),source=await readFile(new URL('../src/lib/integrations/postgres-schema.sql',import.meta.url),'utf8'),hash=createHash('sha256').update(source).digest('hex');
const exists=await sql`SELECT to_regclass('ptsc_coord.schema_version') IS NOT NULL AS present`;
if(exists[0].present){const rows=await sql`SELECT checksum FROM ptsc_coord.schema_version WHERE version='2026-11-24-v1'`;if(rows.length!==1||rows[0].checksum!==hash)throw Error('SCHEMA_VERSION_MISMATCH');report.alreadyInitialized=true;}
else{const statements=source.split('-- ptsc-statement').map(s=>s.trim()).filter(Boolean);await sql.transaction([...statements.map(statement=>sql.query(statement)),sql.query('CREATE TABLE ptsc_coord.schema_version (version text PRIMARY KEY, checksum text NOT NULL, initialized_at timestamptz NOT NULL DEFAULT clock_timestamp())'),sql.query('INSERT INTO ptsc_coord.schema_version (version, checksum) VALUES ($1,$2)',['2026-11-24-v1',hash])]);report.statements=statements.length+2;}
const metadata=await sql`SELECT count(*)::integer AS functions FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='ptsc_coord'`;
if(metadata[0].functions!==3)throw Error('SCHEMA_INCOMPLETE');report.passed=true;report.sourceSha256=hash;report.functions=3;
}catch(error){report.errorCode=error.code??(error.message==='SCHEMA_VERSION_MISMATCH'?error.message:'POSTGRES_INIT_FAILED');await mkdir('.tmp/postgres-homologation',{recursive:true});await writeFile('.tmp/postgres-homologation/schema-error.private.txt',String(error));process.exitCode=1;}
await mkdir('.tmp/postgres-homologation',{recursive:true});await writeFile('.tmp/postgres-homologation/schema.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
