import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const root = process.cwd();
const mathjaxRoot = resolve(require.resolve('mathjax/package.json'), '../es5');
const cdn = 'https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/';
const pages = ['index.html', 'a.html', 'b.html', 'c.html', 'd.html', 'e.html', 'f.html'];
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
const server = createServer(async (req,res) => {
  try {
    const name = new URL(req.url,'http://localhost').pathname.slice(1);
    if (!pages.includes(name) && name !== 'style.css') {res.writeHead(404).end();return;}
    res.writeHead(200, {'Content-Type':types[extname(name)]});
    res.end(await readFile(resolve(root,name)));
  } catch (e) {res.writeHead(500).end(String(e));}
});
await new Promise((ok,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',ok);});
const origin = 'http://127.0.0.1:' + server.address().port;
let browser;
const failures = [];
let total = 0;
try {
  browser = await chromium.launch({headless:true});
  const context = await browser.newContext({viewport:{width:1280,height:900}});
  // Use the identical published MathJax version; never depend on the live CDN during tests.
  await context.route('**/*', async route=>{
    const url=route.request().url();
    if (url.startsWith(cdn)) {
      const path=resolve(mathjaxRoot,decodeURIComponent(new URL(url).pathname.split('/es5/')[1]));
      if (!path.startsWith(mathjaxRoot+sep)) return route.abort();
      return route.fulfill({path,headers:{'access-control-allow-origin':'*'}});
    }
    if (url.startsWith(origin+'/')) return route.continue();
    return route.abort(); // Google Fonts and other external resources are not required for TeX validation.
  });
  const page=await context.newPage();
  // The actual DOM scanner, not just paired delimiters. Undefined commands may render red
  // rather than produce merror in the default MathJax bundle.
  const inspect=()=>[...MathJax.startup.document.math].map(item=>{
    const node=item.typesetRoot;
    const error=node?.querySelector('mjx-merror, merror, [data-mjx-error]');
    const unknown=[...(node?.querySelectorAll('mjx-assistive-mml mtext[mathcolor="red"]')??[])].find(el=>el.textContent.startsWith('\\'));
    return {id:node?.closest('article')?.id??'page',tex:item.math,
      error:error?.getAttribute('data-mjx-error')??error?.textContent??(unknown?'Undefined control sequence: '+unknown.textContent:null),
      rendered:!!node?.isConnected};
  });
  // Negative and positive regression fixtures prove the detector catches the reported error.
  await page.setContent('<p>\\[\\begin{aligned}x&=1\\\\\\boxed{x&=1}\\end{aligned}\\]</p><p>\\[\\nonexistentmacro{x}\\]</p><p>\\[\\boxed{x=1}\\]</p>');
  await page.addScriptTag({url:cdn+'tex-chtml.js'});
  await page.evaluate(()=>MathJax.startup.promise);
  const fixture=await page.evaluate(inspect);
  if(fixture.length!==3 || !fixture[0].error?.includes('Misplaced &') || !fixture[1].error || fixture[2].error)
    throw new Error('Detector regression fixture failed: '+JSON.stringify(fixture));
  console.log('PASS detector regression: invalid alignment, unknown macro, valid boxed formula');
  for (const name of pages) {
    const html=await readFile(resolve(root,name),'utf8');
    const runtimeErrors=[];
    const onError=e=>runtimeErrors.push(e.message);
    page.on('pageerror',onError);
    try {
      await page.goto(origin+'/'+name,{waitUntil:'load',timeout:60000});
      await page.waitForFunction(()=>!!window.MathJax?.startup?.promise,{timeout:60000});
      await page.evaluate(()=>MathJax.startup.promise);
      const result=await page.evaluate(({html})=>{
        const doc=new DOMParser().parseFromString(html,'text/html');
        doc.querySelectorAll('script,noscript,style,textarea,pre,code').forEach(el=>el.remove());
        // Count the authored delimiter pairs per article, excluding JS configuration.
        const count=s=>[...s.matchAll(/(?<!\\)\\\([\s\S]*?(?<!\\)\\\)|(?<!\\)\\\[[\s\S]*?(?<!\\)\\\]/g)].length;
        const counts={page:0};
        for(const article of doc.querySelectorAll('article')){
          counts[article.id]=count(article.textContent);article.remove();
        }
        counts.page=count(doc.body.textContent);
        return counts;
      },{html});
      const items=await page.evaluate(inspect);
      const observed={page:0};
      for(const item of items){
        observed[item.id]=(observed[item.id]??0)+1;
        if(item.error||!item.rendered)failures.push(name+'#'+item.id+': '+(item.error??'not rendered')+'\n  '+item.tex);
      }
      for(const id of new Set([...Object.keys(result),...Object.keys(observed)])){
        if((result[id]??0)!==(observed[id]??0))failures.push(name+'#'+id+': authored '+(result[id]??0)+' vs typeset '+(observed[id]??0));
      }
      for(const e of runtimeErrors)failures.push(name+': pageerror '+e);
      if(!items.length)failures.push(name+': no MathJax items');
      total+=items.length;
      console.log(name+': '+items.length+' formulas; '+items.filter(i=>i.error||!i.rendered).length+' rendering errors');
    } finally {page.off('pageerror',onError);}
  }
  await context.close();
} finally {
  if(browser)await browser.close();
  await new Promise(ok=>server.close(ok));
}
if(failures.length){console.error(failures.join('\n'));process.exitCode=1;}
else console.log('PASS: all '+total+' formulas on '+pages.length+' pages rendered without TeX errors');
