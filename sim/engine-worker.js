'use strict';
// Only this worker owns Python. No simulation payload or report is sent to a server.
const boot=(async()=>{
  importScripts('runtime/pyodide.js');
  const [py,response]=await Promise.all([
    loadPyodide({indexURL:new URL('runtime/',self.location.href).href}),
    fetch('engine.zip',{cache:'no-cache'})
  ]);
  if(!response.ok)throw Error('전투 엔진 파일을 불러오지 못했습니다.');
  py.FS.mkdir('/work');
  py.unpackArchive(await response.arrayBuffer(),'zip',{extractDir:'/work'});
  py.runPython("import os,sys\nos.chdir('/work')\nsys.path.insert(0,'/work')\nimport battle_api");
  const engine=py.pyimport('battle_api');
  engine.progress=(i,total)=>postMessage({event:'progress',done:i,total});
  postMessage({event:'ready'});
  return engine;
})();
boot.catch(e=>postMessage({event:'failed',reason:String(e)}));
self.onmessage=async ({data})=>{
  const {id,path,body}=data;
  try{
    const engine=await boot;
    const value=engine.call(path,body);
    postMessage({id,value:JSON.parse(value)});
  } catch(e){
    postMessage({id,reason:String(e)});
  }
};
