import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const release=JSON.parse(readFileSync('public/waouh-release.json','utf8'));
const flutter=readFileSync('flutter_waouh_app/pubspec.yaml','utf8').match(/^version:\s*(\S+)/m)?.[1]??null;
const migrations=readdirSync('supabase/migrations').filter(x=>x.endsWith('.sql')).sort();
const digest=createHash('sha256');for(const file of migrations)digest.update(file).update(readFileSync('supabase/migrations/'+file));
let sha=process.env.GITHUB_SHA?.trim();
if(!sha){
  try{sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();}
  catch{throw new Error('Build identity missing: pass GITHUB_SHA to builds without Git.');}
}
if(!/^[a-f0-9]{40}$/.test(sha))throw new Error('Invalid build source SHA');
const manifest={schema:'waouh.build.v1',source_sha:sha,built_at:new Date().toISOString(),release_id:release.release_id,android_source_version:flutter,source_migrations:{count:migrations.length,latest:migrations.at(-1),sha256:digest.digest('hex')},scope:'Build source metadata; deployed backend and published APK require independent verification.'};
writeFileSync('public/waouh-build-manifest.json',JSON.stringify(manifest,null,2)+'\n');
console.log('WAOUH build manifest generated for '+sha.slice(0,12));
