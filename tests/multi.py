"""Four-player online test: a host and three joiners on different connections, all acting at once.

Run from the repo root with a local server:  python3 -m http.server 8765 &  then  python3 tests/multi.py
"""
import asyncio, json, os, random, sys, time
from playwright.async_api import async_playwright

SRC = open(os.environ.get('GAMEJS', 'game.js')).read()
SRC = SRC.replace("let last=0;", "window.__k={get G(){return G},NET,press,useBtn,dash,get LV(){return LV},LEVELS,hostStart,backToRoom,onFloor,holderOf,MOV,dropLink,S,ignite,snap,target};let last=0;", 1)
SRC = SRC.replace("function update(dt){", "function update(dt){dt*=(window.__speed||1);", 1)
MOCKP = open('tests/mockpeer.js').read()
MOCKM = open('tests/mockmqtt.js').read()
HELP = open('tests/helpers.js').read()
NETS = {
    'host': {'p2p': True, 'lat': [60, 140], 'rlat': [250, 400], 'loss': 0.0},
    'j1':   {'p2p': True, 'lat': [80, 180], 'rlat': [250, 400], 'loss': 0.0},
    'j2':   {'p2p': False, 'lat': [80, 180], 'rlat': [250, 400], 'loss': 0.10},
    'j3':   {'p2p': True, 'lat': [120, 250], 'rlat': [250, 400], 'loss': 0.0},
    'j4':   {'p2p': True, 'lat': [80, 180], 'rlat': [250, 400], 'loss': 0.0},
    'j5':   {'p2p': True, 'lat': [80, 180], 'rlat': [250, 400], 'loss': 0.0},
}
passed = 0
fails = []
P = {}       # name -> page
SLOT = {}    # name -> slot


def ok(cond, msg):
    global passed
    if cond:
        passed += 1
    else:
        fails.append(msg)
        print('  FAIL:', msg, flush=True)


async def q(page, js):
    return await page.evaluate(f"()=>{{try{{return {js}}}catch(e){{return null}}}}")


async def wait_until(page, js, timeout=20, label=''):
    t0 = time.time()
    while time.time() - t0 < timeout:
        if await q(page, js):
            return True
        await asyncio.sleep(0.1)
    ok(False, f'timeout waiting for {label or js}')
    return False


async def converge_all(label, timeout=20):
    names = [n for n in P if n != 'host' and await q(P[n], "!!(window.__k&&window.__k.G)")]
    t0 = time.time()
    while time.time() - t0 < timeout:
        hs = await q(P['host'], "T.sig()")
        same = True
        for n in names:
            if await q(P[n], "T.sig()") != hs or not await q(P[n], "T.settled()"):
                same = False
                break
        if same and await q(P['host'], "T.settled()"):
            return True
        await asyncio.sleep(0.1)
    bad = [n for n in names if await q(P[n], "T.sig()") != await q(P['host'], "T.sig()")]
    ok(False, f'{label}: screens never matched the host ({", ".join(bad)})')
    return False


async def act(name, js, label, expect=None, timeout=20):
    """One player's action; waits for that player's actions to reach the host, then checks the host."""
    pg = P[name]
    await pg.evaluate(f"()=>{{{js}}}")
    t0 = time.time()
    good = False
    while time.time() - t0 < timeout:
        settled = await q(pg, "T.settled()") if name != 'host' else True
        res = await q(P['host'], f"!!({expect})") if expect else True
        if settled and res:
            good = True
            break
        await asyncio.sleep(0.08)
    ok(good, f'[{name}] {label}' + (f': host never showed {expect}' if expect else ''))
    if not good and os.environ.get('DBG'):
        s = SLOT.get(name, 0)
        print('    host sees:', await q(P['host'], f"JSON.stringify((p=>({{x:p.x,y:p.y,tx:p.tx,ty:p.ty,fx:p.fx,fy:p.fy,hold:p.hold,seq:p.seq,buf:p.buf&&p.buf.length,lagHi:p.lagHi}}))(T.pl({s})))"))
        print('    own view :', await q(pg, "JSON.stringify((p=>({x:p.x,y:p.y,fx:p.fx,fy:p.fy,hold:p.hold}))(T.me()))+' outbox '+JSON.stringify(window.__k.NET.outbox)+' pend '+window.__k.NET.pend.tiles.size"))
    return good


async def go(name, tile, label):
    """Walk (teleport) next to a tile, waiting if another chef is standing in the only spot."""
    for _ in range(60):
        if await q(P[name], f"T.tryGoTo({tile})"):
            await asyncio.sleep(0.05)
            return True
        await asyncio.sleep(0.15)
    ok(False, f'[{name}] {label}: spot next to tile {tile} never free')
    return False


async def cook_flow(name, rid, pc, boards, stations):
    """Cook one recipe start to finish on the given plate counter, using only the given boards/stations."""
    s = SLOT[name]
    me = f"T.pl({s})"
    items = await q(P['host'], f"window.__k.LV.recipes[{rid}].items")
    rname = await q(P['host'], f"window.__k.LV.recipes[{rid}].n")
    side = await q(P[name], "T.me().side")
    rack = await q(P['host'], f"T.find(t=>t.t==='plates'&&t.side==={side})[0]")
    await go(name, rack, 'plate rack')
    await act(name, "T.grab()", f'{rname}: take plate', f"{me}.hold&&{me}.hold.k==='plate'")
    await go(name, pc, 'plate counter')
    await act(name, "T.grab()", f'{rname}: plate on counter', f"T.ti({pc}).item&&T.ti({pc}).item.k==='plate'")
    for iid in items:
        steps = await q(P['host'], f"window.__k.LV.ings['{iid}'].steps")
        crate = await q(P['host'], f"T.find(t=>t.t==='crate'&&t.ing==='{iid}'&&t.side==={side})[0]")
        await go(name, crate, f'{iid} crate')
        await act(name, "T.grab()", f'{rname}: pick {iid}', f"{me}.hold&&{me}.hold.id==='{iid}'")
        for si, st in enumerate(steps):
            if st == 'chop':
                b = boards[0]
                await wait_until(P['host'], f"!T.ti({b}).item", 60, f'[{name}] board {b} free')
                await go(name, b, 'board')
                await act(name, "T.grab()", f'{rname}: {iid} on board', f"T.ti({b}).item&&T.ti({b}).item.id==='{iid}'")
                for k in range(6):
                    await act(name, "T.use()", f'{rname}: chop {iid} {k+1}/6')
                await act(name, "T.grab()", f'{rname}: pick chopped {iid}', f"{me}.hold&&{me}.hold.id==='{iid}'&&{me}.hold.s==={si+1}")
            else:
                stn = stations[st]
                mov = await q(P['host'], f"!!window.__k.MOV['{st}']")
                await go(name, stn, st)
                await act(name, "T.grab()", f'{rname}: {iid} on {st}', f"window.__k.holderOf(T.ti({stn})).item&&window.__k.holderOf(T.ti({stn})).item.id==='{iid}'")
                await wait_until(P['host'], f"window.__k.holderOf(T.ti({stn})).item.s>={si+1}", 30, f'[{name}] {iid} cooks')
                await asyncio.sleep(0.3)
                if mov:
                    await act(name, "T.grab()", f'{rname}: lift {st}', f"{me}.hold&&{me}.hold.k==='vessel'")
                    await go(name, pc, 'plate counter')
                    await act(name, "T.grab()", f'{rname}: pour {iid}', f"T.ti({pc}).item.items.includes('{iid}')")
                    await go(name, stn, st)
                    await act(name, "T.grab()", f'{rname}: return {st}', f"T.ti({stn}).item&&T.ti({stn}).item.k==='vessel'&&!{me}.hold")
                    break
                await act(name, "T.grab()", f'{rname}: take {iid}', f"{me}.hold&&{me}.hold.id==='{iid}'&&!{me}.hold.burnt")
        else:
            await go(name, pc, 'plate counter')
            await act(name, "T.grab()", f'{rname}: add {iid}', f"T.ti({pc}).item.items.includes('{iid}')&&!{me}.hold")
    await go(name, pc, 'plate counter')
    await act(name, "T.grab()", f'{rname}: pick up dish', f"{me}.hold&&{me}.hold.k==='plate'&&{me}.hold.items.length==={len(items)}")
    srv = await q(P['host'], f"T.find(t=>t.t==='serve'&&t.side==={side})")
    for _ in range(60):
        for sv in srv:
            if await q(P[name], f"T.tryGoTo({sv})"):
                break
        else:
            await asyncio.sleep(0.15)
            continue
        break
    team = await q(P['host'], f"{me}.team")
    sc0 = await q(P['host'], f"window.__k.G.score[{team}]")
    await act(name, "T.grab()", f'{rname}: serve', f"!{me}.hold&&window.__k.G.score[{team}]>{sc0}")
    await P[name].evaluate("()=>{const K=window.__k,p=T.me(),mates=K.G.players.filter(q=>q.side===p.side).sort((a,b)=>a.slot-b.slot),k=mates.indexOf(p),xs=K.S.mode==='vs'?(p.side?[12.5,10.5]:[2.5,4.5]):[2.5,5.5,8.5,11.5];T.at(xs[k%xs.length],6.5,0,1)}")


async def setup_round(lv, mode):
    await P['host'].evaluate("([lv,mode])=>{const K=window.__k;if(K.G)K.backToRoom();K.NET.lobby.lv=lv;K.NET.lobby.mode=mode;}", [lv, mode])
    await asyncio.sleep(0.8)
    await P['host'].evaluate("()=>window.__k.hostStart()")
    for n, pg in P.items():
        await wait_until(pg, f"!!(window.__k.G&&window.__k.G.count<=0&&window.__k.LV===window.__k.LEVELS[{lv}]&&window.__k.S.mode==='{mode}')", 30, f'{n} starts {mode} round in kitchen {lv}')
    await P['host'].evaluate("()=>{window.__k.G.time=9999}")
    await converge_all(f'{mode} kitchen {lv} start')


async def random_walk(name, secs):
    pg = P[name]
    keys = ['w', 'a', 's', 'd']
    t0 = time.time()
    while time.time() - t0 < secs:
        k = random.choice(keys)
        await pg.keyboard.down(k)
        await asyncio.sleep(random.uniform(0.15, 0.5))
        await pg.keyboard.up(k)
        if random.random() < 0.15:
            await pg.keyboard.press('q')
    for k in keys:
        await pg.keyboard.up(k)


# Measures how fast other chefs appear to move between frames. A dash tops out at 11 tiles/s,
# so anything far above that (twice dash speed) (or any big hop) is a visible glitch, whatever the frame rate.
JUMP_JS = """async(secs)=>{const G=window.__k.G,me=G.players.find(p=>p.li===0);const last={},mx={},sp={};let frames=0;const t0=performance.now();let pt=t0;
 while(performance.now()-t0<secs*1000){await new Promise(r=>requestAnimationFrame(r));frames++;const now=performance.now(),dt=Math.max(.008,(now-pt)/1000);pt=now;
  for(const p of G.players){if(p===me)continue;if(last[p.slot]){const d=Math.hypot(p.x-last[p.slot][0],p.y-last[p.slot][1]);mx[p.slot]=Math.max(mx[p.slot]||0,d);sp[p.slot]=Math.max(sp[p.slot]||0,d/dt)}last[p.slot]=[p.x,p.y]}}
 return {mx,sp,frames,off:G.players.filter(p=>!window.__k.onFloor(p.x,p.y)).map(p=>p.slot)}}"""


async def main():
    global P
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        ctx = await b.new_context(viewport={'width': 844, 'height': 390})
        async def r1(r): await r.fulfill(body=MOCKP, content_type='application/javascript')
        async def r2(r): await r.fulfill(body=MOCKM, content_type='application/javascript')
        async def r3(r): await r.fulfill(body=SRC, content_type='application/javascript')
        await ctx.route('**/lib/peerjs.min.js*', r1)
        await ctx.route('**/lib/mqtt.min.js*', r2)
        await ctx.route('**/game.js*', r3)
        errs = []

        async def open_page(name, url):
            pg = await ctx.new_page()
            await pg.add_init_script(f"window.__net={json.dumps(NETS[name])};const _gi=Storage.prototype.getItem;Storage.prototype.getItem=function(k){{return k==='kf_name'?'{name.upper()}':_gi.call(this,k)}};" + HELP)
            pg.on('pageerror', lambda e, n=name: errs.append(f'{n}: {e}'))
            await pg.goto(url)
            return pg

        t0 = time.time()
        # ---------- lobby ----------
        print('lobby: host + 3 joiners', flush=True)
        P['host'] = await open_page('host', 'http://localhost:8765/')
        await P['host'].wait_for_timeout(500)
        await P['host'].click('.mode[data-m=online]')
        await P['host'].fill('#onName', 'Host')
        await P['host'].click('#onCreate')
        await wait_until(P['host'], "!document.getElementById('lobby').hidden", 15, 'room opens')
        code = await P['host'].text_content('#lbCode')
        for n in ('j1', 'j2', 'j3'):
            P[n] = await open_page(n, f'http://localhost:8765/?room={code}')
            await P[n].evaluate(f"()=>{{document.getElementById('onName').value='{n.upper()}'}}")
        for n in ('j1', 'j2', 'j3'):
            await wait_until(P[n], "!!window.__k.NET.joined", 40, f'{n} joins')
        for n, pg in P.items():
            SLOT[n] = await q(pg, "window.__k.NET.mySlot") if n != 'host' else 0
        print('  joined via', {n: await q(P[n], 'window.__k.NET.via') for n in ('j1', 'j2', 'j3')}, 'slots', SLOT, flush=True)
        ok(sorted(SLOT.values()) == [0, 1, 2, 3], f'four different chef slots {SLOT}')
        await asyncio.sleep(2.5)
        for n, pg in P.items():
            cnt = await q(pg, "window.__k.NET.lobby.players.length")
            ok(cnt == 4, f'{n} sees 4 chefs in the lobby (sees {cnt})')
        P5 = await open_page('j5', f'http://localhost:8765/?room={code}')
        await wait_until(P5, "/full/.test(document.getElementById('onStatus').textContent)", 30, '5th player told the room is full')
        ok(await q(P['host'], "window.__k.NET.lobby.players.length===4"), 'a 5th player does not get in')
        await P5.close()

        # ---------- 4-player co-op, everyone cooking at the same time ----------
        print('co-op: 4 chefs cooking 4 recipes at the same time (Burger Diner)', flush=True)
        await setup_round(0, 'coop')
        await P['host'].evaluate("()=>{const K=window.__k,G=K.G;G.orders=[0,1,2,3,4].map(i=>({r:K.LV.recipes[i],t:900,lim:900,a:1,id:500+i}));for(const t of G.tiles)if(t.t==='plates')t.n=6}")
        g = lambda x, y: y * 15 + x
        jobs = {
            'host': (4, g(5, 4), [g(0, 2)], {}),                       # garden salad: chop on left board
            'j1':   (0, g(6, 4), [], {'grill': g(5, 0)}),             # burger on grill 1
            'j2':   (1, g(8, 4), [], {'grill': g(6, 0)}),             # cheeseburger on grill 2
            'j3':   (3, g(9, 4), [g(14, 2)], {'fryer': g(8, 0)}),     # fries: right board + fryer
        }
        await asyncio.gather(*[cook_flow(n, *jobs[n]) for n in jobs])
        await converge_all('after 4 simultaneous recipes')
        ok(await q(P['host'], "window.__k.G.served[0]>=4"), f'all 4 dishes served (served {await q(P["host"], "window.__k.G.served[0]")})')
        if os.environ.get('ONLY') == 'coop':
            print(f'{passed} checks passed, {len(fails)} failed', flush=True)
            return

        # ---------- contention ----------
        print('contention: two chefs grab the same thing at once', flush=True)
        await P['host'].evaluate(f"()=>{{const G=window.__k.G;for(const p of G.players)if(p.li===0){{p.x=12.5;p.y=6.5;p.safe=[12.5,6.5]}};G.tiles[{g(5,3)}].item={{k:'ing',id:'tomato',s:0}}}}")
        await converge_all('tomato on island corner')
        await P['j1'].evaluate("()=>T.at(4.5,3.5,1,0)")
        await P['j3'].evaluate("()=>T.at(5.5,2.5,0,1)")
        await asyncio.sleep(0.6)
        await asyncio.gather(P['j1'].evaluate("()=>T.grab()"), P['j3'].evaluate("()=>T.grab()"))
        await converge_all('same-item grab settles', 25)
        holders = await q(P['host'], "window.__k.G.players.filter(p=>p.hold&&p.hold.id==='tomato').map(p=>p.slot)")
        ok(holders is not None and len(holders) == 1, f'exactly one chef ends up with the tomato (holders {holders})')
        for n in ('j1', 'j3'):
            ok(await q(P[n], "window.__k.G.players.filter(p=>p.hold&&p.hold.id==='tomato').length===1"), f'{n} agrees only one chef has it')
        winner = [n for n in ('j1', 'j3') if SLOT[n] == (holders or [None])[0]]
        if winner:
            await act(winner[0], "T.at(1.5,2.5,-1,0);T.grab()", 'put tomato on board', f"T.ti({g(0,2)}).item&&T.ti({g(0,2)}).item.id==='tomato'")
        print('contention: two chefs chop the same board, alternating taps', flush=True)
        await P['j1'].evaluate("()=>T.at(1.5,2.5,-1,0)")
        await P['j3'].evaluate("()=>T.at(1.5,1.6,-0.707,0.707)")
        await asyncio.sleep(0.6)
        for n in ('j1', 'j3'):
            ok(await q(P[n], f"(window.__k.target(T.me())||{{}}).i==={g(0,2)}"), f'{n} is facing the shared board')
        for k in range(3):
            await asyncio.gather(P['j1'].evaluate("()=>T.use()"), P['j3'].evaluate("()=>T.use()"))
            await asyncio.sleep(0.12)
        await converge_all('shared board settles', 25)
        ok(await q(P['host'], f"T.ti({g(0,2)}).item.s===1&&T.ti({g(0,2)}).prog===0"), 'six chops from two chefs finish the tomato exactly once')
        print('throw from one joiner to another', flush=True)
        await act('j1', "T.at(1.5,2.5,-1,0);T.grab()", 'pick chopped tomato', f"T.pl({SLOT['j1']}).hold&&T.pl({SLOT['j1']}).hold.id==='tomato'")
        await P['j2'].evaluate("()=>{const p=T.me();p.x=6.5;p.y=6.5;p.safe=[6.5,6.5]}")
        await P['j3'].evaluate("()=>{const p=T.me();p.x=10.5;p.y=1.5;p.safe=[10.5,1.5]}")
        await asyncio.sleep(1.2)
        await act('j1', "T.at(2.5,6.5,1,0);T.use()", 'throw to J2 (on the relay)', f"T.pl({SLOT['j2']}).hold&&T.pl({SLOT['j2']}).hold.id==='tomato'", 25)
        await converge_all('catch settles')
        print('two chefs serve the same dish, only one order', flush=True)
        await P['host'].evaluate(f"()=>{{const K=window.__k,G=K.G;G.orders=[{{r:K.LV.recipes[0],t:900,lim:900,a:1,id:900}}];G.spawnT=999;for(const p of G.players)p.hold=null;G.players.find(p=>p.slot=={SLOT['j1']}).hold={{k:'plate',items:['bun','patty']}};G.players.find(p=>p.slot=={SLOT['j3']}).hold={{k:'plate',items:['bun','patty']}}}}")
        await converge_all('both holding burgers')
        await P['j1'].evaluate("()=>T.at(13.5,4.5,1,0)")
        await P['j3'].evaluate("()=>T.at(13.5,5.5,1,0)")
        await asyncio.sleep(0.6)
        sc0 = await q(P['host'], "window.__k.G.score[0]")
        await asyncio.gather(P['j1'].evaluate("()=>T.grab()"), P['j3'].evaluate("()=>T.grab()"))
        await converge_all('double serve settles', 25)
        left = await q(P['host'], f"[T.pl({SLOT['j1']}).hold,T.pl({SLOT['j3']}).hold].filter(Boolean).length")
        ok(left == 1, f'one burger served, the other chef keeps theirs (plates left {left})')
        ok(await q(P['host'], f"window.__k.G.score[0]>{sc0}&&window.__k.G.orders.every(o=>o.id!==900)"), 'the order is filled once')
        await P['host'].evaluate("()=>{const G=window.__k.G;G.spawnT=5;for(const p of G.players)p.hold=null}")
        await converge_all('cleanup')

        # ---------- everyone moving and dashing at once ----------
        print('movement: all 4 chefs walking and dashing at once', flush=True)
        await P['host'].evaluate("()=>{const p=window.__k.G.players.find(p=>p.li===0);p.x=3.5;p.y=5.5;p.safe=[3.5,5.5]}")
        await P['j1'].evaluate("()=>T.at(11.5,5.5,0,1)")
        await P['j2'].evaluate("()=>T.at(3.5,1.5,0,1)")
        await P['j3'].evaluate("()=>T.at(11.5,1.5,0,1)")
        await asyncio.sleep(1)
        watch = [P[n].evaluate(JUMP_JS, 6) for n in P]
        walk = [random_walk(n, 5) for n in P]
        res = await asyncio.gather(*watch, *walk)
        for n, r in zip(P, res[:4]):
            worst = max(r['mx'].values()) if r['mx'] else 0
            fast = max(r['sp'].values()) if r['sp'] else 0
            ok(worst < 0.8 and fast < 22, f'{n}: other chefs move smoothly (top on-screen speed {fast:.1f} tiles/s, biggest step {worst:.2f} tiles, {r["frames"]} frames)')
            ok(not r['off'], f'{n}: nobody ends up off the floor ({r["off"]})')
        await asyncio.sleep(1.5)
        hp = await q(P['host'], "Object.fromEntries(window.__k.G.players.map(p=>[p.slot,[p.x,p.y]]))")
        for n in ('j1', 'j2', 'j3'):
            cp = await q(P[n], "Object.fromEntries(window.__k.G.players.map(p=>[p.slot,[p.x,p.y]]))")
            for s, (x, y) in hp.items():
                cx, cy = cp.get(s, [99, 99])
                ok(abs(cx - x) < 0.2 and abs(cy - y) < 0.2, f'{n} agrees where chef {s} is after walking ({cx:.2f},{cy:.2f}) vs host ({x:.2f},{y:.2f})')
        size = len(json.dumps(await q(P['host'], "window.__k.snap()")))
        ok(size < 6000, f'4-player update message stays small ({size} bytes)')

        # ---------- 2 v 2 versus ----------
        print('versus: 2 v 2 (Taqueria), both teams cooking at once', flush=True)
        await setup_round(2, 'vs')
        teams = {n: await q(P['host'], f"T.pl({SLOT[n]}).team") for n in P}
        ok(sorted(teams.values()) == [0, 0, 1, 1], f'two chefs per team {teams}')
        for n in P:
            x = await q(P['host'], f"T.pl({SLOT[n]}).x")
            ok((x < 7) == (teams[n] == 0), f'{n} starts in their own team kitchen (x={x:.1f}, team {teams[n]})')
        await P['host'].evaluate("()=>{const K=window.__k,G=K.G;G.orders=[0,0,3,3,4,4].map((r,i)=>({r:K.LV.recipes[r],t:900,lim:900,a:1,id:700+i}));for(const t of G.tiles)if(t.t==='plates')t.n=4}")
        t0n = [n for n in P if teams[n] == 0]
        t1n = [n for n in P if teams[n] == 1]
        def side_tiles(team):
            return f"(()=>{{const G=window.__k.G,sd={team};return {{counters:G.tiles.filter(t=>t.side===sd&&t.t==='counter'&&!t.item&&t.y===7&&T.adj(t)).map(t=>t.i).concat(G.tiles.filter(t=>t.side===sd&&t.t==='counter'&&!t.item&&t.y===4&&T.adj(t)).map(t=>t.i)),boards:G.tiles.filter(t=>t.side===sd&&t.t==='chop').map(t=>t.i),pans:G.tiles.filter(t=>t.side===sd&&t.t==='cook'&&t.kind==='pan').map(t=>t.i),pots:G.tiles.filter(t=>t.side===sd&&t.t==='cook'&&t.kind==='pot').map(t=>t.i)}}}})()"
        st0 = await q(P['host'], side_tiles(0))
        st1 = await q(P['host'], side_tiles(1))
        print('  team kitchens', st0, st1, flush=True)
        vs_jobs = []
        for team, names, st in ((0, t0n, st0), (1, t1n, st1)):
            # first chef: bean burrito (beans in pot); second chef: guacamole (two chops)
            vs_jobs.append(cook_flow(names[0], 3, st['counters'][0], [st['boards'][0]], {'pot': st['pots'][0]}))
            vs_jobs.append(cook_flow(names[1], 4, st['counters'][1], [st['boards'][1]], {}))
        await asyncio.gather(*vs_jobs)
        await converge_all('after 2v2 cooking')
        sc = await q(P['host'], "window.__k.G.score")
        ok(sc[0] > 0 and sc[1] > 0, f'both teams scored {sc}')
        for n in P:
            ok(await q(P[n], "window.__k.G.score") == sc, f'{n} shows the same team scores')

        # ---------- someone leaves mid-round ----------
        print('a joiner leaves mid-round', flush=True)
        await P['j3'].close()
        del P['j3']
        await asyncio.sleep(2)
        ok(await q(P['host'], f"!!T.pl({SLOT['j3']})"), 'the leaver\'s chef stays (frozen) so the round is not disrupted')
        await act('j1', f"T.goTo(T.find(t=>t.t==='crate'&&t.side===T.me().side)[0]);T.grab()", 'others keep playing after someone leaves', f"!!T.pl({SLOT['j1']}).hold")
        await converge_all('after leave')
        await asyncio.sleep(12)  # abrupt drop (no goodbye): host notices after its 12s silence timeout
        ok(await q(P['host'], f"!window.__k.NET.links.has({SLOT['j3']})"), 'host notices the silent player within the timeout')
        await P['host'].evaluate("()=>{window.__k.G.time=0.5}")
        for n, pg in P.items():
            await wait_until(pg, "!document.getElementById('results').hidden", 20, f'{n} sees the results')
        await P['host'].click('#rsLv')
        for n in ('j1', 'j2'):
            await wait_until(P[n], "!document.getElementById('lobby').hidden", 20, f'{n} back in the room')
        ok(await q(P['host'], "window.__k.NET.lobby.players.length===3"), 'the leaver is removed from the room afterwards')
        P['j4'] = await open_page('j4', f'http://localhost:8765/?room={code}')
        await wait_until(P['j4'], "!!window.__k.NET.joined", 30, 'a new player joins the free spot')
        SLOT['j4'] = await q(P['j4'], "window.__k.NET.mySlot")
        ok(SLOT['j4'] == SLOT['j3'], f'the new player takes the free slot ({SLOT["j4"]})')
        await asyncio.sleep(2.5)
        for n, pg in P.items():
            ok(await q(pg, "window.__k.NET.lobby.players.length===4"), f'{n} sees 4 chefs again')
        print('4-player co-op round with the new player (Noodle House)', flush=True)
        await setup_round(4, 'coop')
        await P['host'].evaluate("()=>{const K=window.__k,G=K.G;G.orders=[0,2,4,3].map((r,i)=>({r:K.LV.recipes[r],t:900,lim:900,a:1,id:800+i}));for(const t of G.tiles)if(t.t==='plates')t.n=6}")
        jobs2 = {
            'host': (2, g(5, 4), [g(0, 2)], {'pan': g(8, 0)}),     # kung pao chicken: chop, pan 1
            'j1':   (4, g(6, 4), [], {'steam': g(9, 0)}),         # dumplings x2: steamer
            'j2':   (3, g(8, 4), [g(14, 2)], {'pan': g(6, 0)}),   # spicy shrimp: pan 2 + chop chili
            'j4':   (0, g(9, 4), [g(14, 2)], {'pot': g(5, 0), 'pan': g(6, 0)}),  # shrimp noodles
        }
        pans = await q(P['host'], "window.__k.G.tiles.filter(t=>t.t==='cook').map(t=>[t.i,t.kind])")
        print('  stoves', pans, flush=True)
        await asyncio.gather(*[cook_flow(n, *jobs2[n]) for n in jobs2])
        await converge_all('after second 4-player round')
        ok(await q(P['host'], "window.__k.G.served[0]>=4"), 'all 4 dishes served in the second round')

        print(f'\n{passed} checks passed, {len(fails)} failed, page errors: {len(errs)}, {time.time()-t0:.0f}s', flush=True)
        for e in errs[:10]:
            print('  PAGE ERROR', e)
        await b.close()

asyncio.run(main())
