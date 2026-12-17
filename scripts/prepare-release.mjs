import {readFile,writeFile,mkdir,cp,stat,readdir} from 'node:fs/promises';
import {resolve,relative,sep} from 'node:path';
import {createHash} from 'node:crypto';
export const requiredFirebase=['VITE_FIREBASE_API_KEY','VITE_FIREBASE_AUTH_DOMAIN','VITE_FIREBASE_PROJECT_ID','VITE_FIREBASE_APP_ID'];
export function validateReleaseEnv(env){
 const missing=requiredFirebase.filter(k=>typeof env[k]!=='string'||!env[k].trim());
 if(missing.length)throw new Error('Faltan variables web Firebase: '+missing.join(', '));
 const project=env.VITE_FIREBASE_PROJECT_ID.trim();
 if(!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(project)||project.startsWith('demo-'))throw new Error('Project ID Firebase inválido para publicación.');
 return project;
}
async function listFiles(root,dir=root){
 const result=[];
 for(const item of await readdir(dir,{withFileTypes:true})){const path=resolve(dir,item.name);if(item.isSymbolicLink())throw new Error('Enlace simbólico en paquete');if(item.isDirectory())result.push(...await listFiles(root,path));else if(item.isFile())result.push(relative(root,path).split(sep).join('/'));}
 return result.sort();
}
export async function prepareRelease(env,root=process.cwd()){
 const project=validateReleaseEnv(env),sha=env.GITHUB_SHA;
 if(typeof sha!=='string'||!/^[0-9a-f]{40}$/.test(sha))throw new Error('Se requiere SHA exacto de compilación.');
 const pkg=JSON.parse(await readFile(resolve(root,'package.json'),'utf8')),config=JSON.parse(await readFile(resolve(root,'firebase.json'),'utf8'));
 if(config.hosting?.public!=='dist'||config.firestore?.rules!=='firestore.rules'||config.firestore?.indexes!=='firestore.indexes.json')throw new Error('Configuración de Hosting o Firestore inesperada.');
 const dist=resolve(root,'dist'),html=await readFile(resolve(dist,'index.html'),'utf8');
 if(!html.includes('id="app"')||!html.includes('src="/assets/'))throw new Error('El build no contiene la entrada Vite con base raíz.');
 const refs=[...html.matchAll(/(?:src|href)="(\/assets\/[^"?#]+)"/g)].map(m=>m[1]);
 if(!refs.length)throw new Error('Sin recursos compilados.');
 for(const url of refs){const path=resolve(dist,'.'+url);if(!path.startsWith(dist+sep)||!(await stat(path)).isFile())throw new Error('Recurso compilado inválido.');}
 const out=resolve(root,'release-bundle');await mkdir(out,{recursive:false});
 for(const item of ['dist','firebase.json','firestore.rules','firestore.indexes.json'])await cp(resolve(root,item),resolve(out,item),{recursive:true});
 const paths=await listFiles(out);const hashes=[];
 for(const path of paths){const content=await readFile(resolve(out,path));hashes.push(createHash('sha256').update(content).digest('hex')+'  '+path);}
 await writeFile(resolve(out,'SHA256SUMS'),hashes.join('\n')+'\n');
 await writeFile(resolve(out,'release.json'),JSON.stringify({version:pkg.version,commit:sha,projectId:project,files:paths.length},null,2)+'\n');
 return {version:pkg.version,commit:sha,files:paths.length};
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(new URL(import.meta.url).pathname)){
 try{if(process.argv.includes('--check-env'))validateReleaseEnv(process.env);else console.log(await prepareRelease(process.env));}catch(error){console.error(error.message);process.exitCode=1;}
}
