import sys,asyncio,json,os,urllib.parse;sys.path.insert(0,'/tmp/sv');from lib import *
from playwright.async_api import async_playwright
A=json.load(open('/tmp/al/alias.json'))
EXTRA={'crossing':['Frogger','FROGGER ','crossy'],'chomp':['pacman','Pac Man','pac-man'],'drop':['connect four','connect 4','connect4','Connect Four'],'ramp':['skeeball','skee-ball','skee ball'],'wrap':['tictactoe','tic-tac-toe','noughts'],'lineup':['wordle','Wordle'],'sweep':['minesweeper','mine sweeper'],'tiles':['mahjong','mah-jong'],'brick':['breakout','brick breaker'],'coil':['snake'],'slide':['2048'],'tumble':['yahtzee'],'rack':['rummikub'],'shoe':['blackjack','black jack'],'flip':['othello'],'herd':['connections'],'glint':['candy crush','match-3','bejeweled'],'spare':['bowling','ten-pin'],'break':['8-ball','snooker','pool'],'puck':['air hockey','airhockey'],'eights':['uno'],'siege':['angry birds'],'junction':['ticket to ride'],'jam':['rush hour'],'merge':['suika'],'deal':['balatro'],'globe':['geoguessr'],'twofold':['word search','wordsearch','strands'],'sixes':['sudoku'],'hive':['spelling bee'],'plink':['plinko'],'penalty':['soccer','penalty shootout'],'gammon':['backgammon']}
async def main(vp):
    out={}
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        c,p=await newpage(br,'games',out,vp)
        await p.goto('https://kiwisart.com/games/');await p.wait_for_timeout(1500)
        res=await p.evaluate("""async(T)=>{const q=document.getElementById('q'),miss=[],wrongTag=[];let n=0;
          const vis=g=>{const a=document.querySelector('a.game.'+g+':not(.famdup)')||document.querySelector('a.game.'+g);return !![...document.querySelectorAll('a.game.'+g)].find(a=>!a.classList.contains('hide')&&a.getClientRects().length&&a.getBoundingClientRect().height>10);};
          for(const [g,list] of Object.entries(T))for(const t of list){q.value=t;q.dispatchEvent(new Event('input',{bubbles:true}));n++;if(!vis(g))miss.push(g+':'+t);}
          q.value='frogger';q.dispatchEvent(new Event('input',{bubbles:true}));const shown=[...document.querySelectorAll('a.game:not(.hide)')].filter(a=>a.getClientRects().length).map(a=>a.className.split(' ')[1]+' | '+((a.querySelector('.twTag')||{}).textContent||''));
          q.value='card';q.dispatchEvent(new Event('input',{bubbles:true}));const card=[...document.querySelectorAll('a.game:not(.hide)')].filter(a=>a.getClientRects().length).map(a=>a.className.split(' ')[1]);
          q.value='zzzz';q.dispatchEvent(new Event('input',{bubbles:true}));const none=!document.getElementById('noRes').hidden;
          q.value='';q.dispatchEvent(new Event('input',{bubbles:true}));const all=new Set([...document.querySelectorAll('a.game')].map(a=>a.className.split(' ')[1])).size;
          return {n,miss,shown,card,none,all,ph:q.placeholder,phFits:q.scrollWidth<=q.clientWidth+1}}""",{**{g:v.split(',') for g,v in A.items()},**{g+'_x':[] for g in []}})
        res2=await p.evaluate("""async(T)=>{const q=document.getElementById('q'),miss=[];let n=0;
          for(const [g,list] of Object.entries(T))for(const t of list){q.value=t;q.dispatchEvent(new Event('input',{bubbles:true}));n++;const ok=!![...document.querySelectorAll('a.game.'+g)].find(a=>!a.classList.contains('hide')&&a.getClientRects().length);if(!ok)miss.push(g+':'+t);}
          q.value='';q.dispatchEvent(new Event('input',{bubbles:true}));return {n,miss}}""",EXTRA)
        print(vp,json.dumps(res)[:1500]);print('typed variants',res2,'errs',out.get('errs'))
        await br.close()
asyncio.run(main((393,852)));asyncio.run(main((320,568)))
