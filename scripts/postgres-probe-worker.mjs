const root=new URL(process.env.PTSC_POSTGRES_PROBE_ROOT);
const {NeonCoordinationDatabase,PostgresLockProvider}=await import(new URL('src/lib/integrations/postgres.mjs',root));
const {UncertainWriteError}=await import(new URL('src/lib/domain/model.mjs',root));
const database=new NeonCoordinationDatabase(process.env.PTSC_COORD_DATABASE_URL),locks=new PostgresLockProvider(database),pending=new Map();
process.on('message',async m=>{
  if(m.type==='release'){pending.get(m.id)?.();return;}
  if(m.type!=='run')return;
  try{
    await locks.run(m.resources,async()=>{process.send({event:'entered',id:m.id});if(m.mode==='hold')await new Promise(resolve=>pending.set(m.id,resolve));if(m.mode==='uncertain')throw new UncertainWriteError();});
    process.send({event:'result',id:m.id,ok:true});
  }catch(error){process.send({event:'result',id:m.id,ok:false,code:error.code??'WORKER_FAILED'});}
  finally{pending.delete(m.id);}
});
process.send({event:'ready'});
