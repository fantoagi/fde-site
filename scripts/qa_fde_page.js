const { chromium } = require('playwright');
(async()=>{
  const browser = await chromium.launch({headless:true, executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  for (const cfg of [{name:'desktop',width:1440,height:1000},{name:'mobile',width:700,height:1000}]) {
    const page = await browser.newPage({viewport:{width:cfg.width,height:cfg.height}});
    const errors=[]; page.on('pageerror',e=>errors.push(String(e))); page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await page.goto('http://127.0.0.1:8765/FDE%E5%85%A8%E6%99%AF%E5%AE%9E%E6%88%98_%E5%8F%91%E5%B8%83%E7%89%88.html',{waitUntil:'networkidle'});
    const info=await page.evaluate(()=>({
      title:document.title,
      bodyScroll:document.documentElement.scrollWidth,
      viewport:window.innerWidth,
      sidebar:getComputedStyle(document.querySelector('.sidebar')).transform,
      toggle:getComputedStyle(document.querySelector('.mobile-toggle')).display,
      glossaryRows:document.querySelectorAll('#glossary tbody tr').length,
      roiRows:document.querySelectorAll('#scenario-body tr').length,
      missingAnchors:[...document.querySelectorAll('a[href^="#"]')].filter(a=>!document.querySelector(a.getAttribute('href'))).map(a=>a.getAttribute('href')),
      margin:document.querySelector('#cm-margin')?.textContent,
      arch:document.querySelector('#a-title')?.textContent
    }));
    await page.screenshot({path:`D:/fde-site/.qa-${cfg.name}.png`,fullPage:false});
    console.log(cfg.name,JSON.stringify(info), 'errors',JSON.stringify(errors));
    await page.close();
  }
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});

