import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {parseArgs} from 'node:util';
import worker from './dist/server/index.js';
const storage=new DatabaseSync(process.env.TET_DB||'xom-tet.sqlite');
storage.exec(readFileSync('drizzle/0000_neighborhoods.sql','utf8').replace('CREATE TABLE ','CREATE TABLE IF NOT EXISTS '));
const DB={prepare(sql){
  const stmt=storage.prepare(sql);
  return {bind(...params){return {
    first:async()=>stmt.get(...params)||null,
    run:async()=>({meta:stmt.run(...params)})
  };}};
}};
const {values}=parseArgs({options:{port:{type:'string'},host:{type:'string'},strictPort:{type:'boolean'}}});
const port=Number(values.port||process.env.PORT||4173);
const host=values.host||'0.0.0.0';
createServer(async(req,res)=>{
  try {
    const options={method:req.method,headers:req.headers};
    if(!['GET','HEAD'].includes(req.method)){
      options.body=req;options.duplex='half';
    }
    const response=await worker.fetch(new Request('http://127.0.0.1:'+port+req.url,options),{DB});
    res.writeHead(response.status,Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch(e) {
    console.error(e);res.writeHead(500);res.end('Server error');
  }
}).listen(port,host,()=>process.stdout.write('Xom Tet Oi: http://'+host+':'+port+'\n'));
