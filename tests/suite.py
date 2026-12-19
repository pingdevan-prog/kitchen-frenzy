import asyncio, json, sys, time
from playwright.async_api import async_playwright

SCEN = sys.argv[1] if len(sys.argv) > 1 else 'p2p'
ONLY = sys.argv[2] if len(sys.argv) > 2 else 'all'
ONLY2 = sys.argv[3] if len(sys.argv) > 3 else ''
CFG = {
    'p2p':   {'p2p': True,  'lat': [80, 180], 'rlat': [300, 450], 'loss': 0.0},
    'relay': {'p2p': False, 'lat': [80, 180], 'rlat': [250, 400], 'loss': 0.10},
}[SCEN]
SRC = open('game.js').read()
SRC = SRC.replace("let last=0;", "window.__k={get G(){return G},NET,press,useBtn,dash,get LV(){return LV},LEVELS,hostStart,backToRoom,onFloor,holderOf,MOV,dropLink,S,ignite};let last=0;", 1)
SRC = SRC.replace("function update(dt){", "function update(dt){dt*=(window.__speed||1);", 1)
MOCKP = open('tests/mockpeer.js').read()
MOCKM = open('tests/mockmqtt.js').read()
HELP = open('tests/helpers.js').read()

passed = 0
fails = []
H = C = None


def ok(cond, msg):
    global passed
    if cond:
        passed += 1
    else:
        fails.append(msg)
        print('  FAIL:', msg, flush=True)


async def converge(label, timeout=15):
    t0 = time.time()
    a = b = None
    while time.time() - t0 < timeout:
        a = await H.evaluate("T.sig()")
        b = await C.evaluate("T.sig()")
        if a == b and await C.evaluate("T.settled()") and await H.evaluate("T.settled()"):
            return True
        await asyncio.sleep(0.08)
    ok(False, f'{label}: host and joiner never matched\n    host:  {a}\n    joiner:{b}')
    return False


async def act(page, js, label, expect=None, timeout=15):
    """Run an action on the actor page, wait until both copies match, then check the host's state."""
    await page.evaluate(f"()=>{{{js}}}")
    if not await converge(label, timeout):
        return False
    if expect:
        res = await H.evaluate(f"()=>{{try{{return !!({expect})}}catch(e){{return 'ERR '+e.message}}}}")
        ok(res is True, f'{label}: expected {expect} on host, got {res}')
        return res is True
    return True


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


async def start_round(lv):
    await H.evaluate("lv=>{const K=window.__k;if(K.G)K.backToRoom();K.NET.lobby.lv=lv;K.NET.lobby.mode='coop';}", lv)
    await asyncio.sleep(0.6)
    await H.evaluate("()=>window.__k.hostStart()")
    await wait_until(C, f"!!(window.__k.G&&window.__k.G.count<=0&&window.__k.LV===window.__k.LEVELS[{lv}])", 25, f'joiner starts kitchen {lv}')
    await wait_until(H, "window.__k.G.count<=0", 10, 'host countdown')
    await H.evaluate("()=>{const G=window.__k.G;G.time=9999;const h=G.players[0];h.x=12.5;h.y=5.5;h.safe=[12.5,5.5]}")
    await converge(f'kitchen {lv} start')


async def prep_and_add(A, slot, lv, rid, iid, pc):
    tag = f'k{lv} r{rid} {iid}'
    steps = await q(H, f"window.__k.LV.ings['{iid}'].steps")
    crate = await q(A, f"T.find(t=>t.t==='crate'&&t.ing==='{iid}')[0]")
    ok(crate is not None, f'{tag}: crate exists')
    await act(A, f"T.goTo({crate});T.grab()", f'{tag} pick from crate', f"T.pl({slot}).hold&&T.pl({slot}).hold.id==='{iid}'&&T.pl({slot}).hold.s===0")
    for si, st in enumerate(steps):
        if st == 'chop':
            b = await q(A, "T.free('chop')")
            await act(A, f"T.goTo({b});T.grab()", f'{tag} place on board', f"T.ti({b}).item&&T.ti({b}).item.id==='{iid}'&&!T.pl({slot}).hold")
            for k in range(6):
                want = f"T.ti({b}).item.s==={si+1}&&T.ti({b}).prog===0" if k == 5 else f"Math.abs(T.ti({b}).prog-{(k+1)/6})<.01"
                await act(A, "T.use()", f'{tag} chop {k+1}/6', want)
            await act(A, "T.grab()", f'{tag} pick chopped', f"T.pl({slot}).hold&&T.pl({slot}).hold.s==={si+1}")
        else:
            stn = await q(A, f"T.station('{st}')")
            ok(stn is not None, f'{tag}: free {st} station')
            mov = await q(H, f"!!window.__k.MOV['{st}']")
            await act(A, f"T.goTo({stn});T.grab()", f'{tag} put on {st}', f"window.__k.holderOf(T.ti({stn})).item.id==='{iid}'&&!T.pl({slot}).hold")
            await H.evaluate("()=>{window.__speed=5}")
            await wait_until(H, f"window.__k.holderOf(T.ti({stn})).item.s>={si+1}", 20, f'{tag} cooked on {st}')
            await H.evaluate("()=>{window.__speed=1}")
            await converge(f'{tag} after cooking')
            if mov:
                await act(A, "T.grab()", f'{tag} lift {st}', f"T.pl({slot}).hold&&T.pl({slot}).hold.k==='vessel'&&T.pl({slot}).hold.item.s==={si+1}&&!T.ti({stn}).item")
                await act(A, f"T.goTo({pc});T.grab()", f'{tag} pour from {st}', f"T.ti({pc}).item.items.includes('{iid}')&&!T.pl({slot}).hold.item")
                await act(A, f"T.goTo({stn});T.grab()", f'{tag} return {st}', f"T.ti({stn}).item&&T.ti({stn}).item.k==='vessel'&&!T.pl({slot}).hold")
                return
            await act(A, "T.grab()", f'{tag} take from {st}', f"T.pl({slot}).hold&&T.pl({slot}).hold.id==='{iid}'&&!T.ti({stn}).item")
    await act(A, f"T.goTo({pc});T.grab()", f'{tag} add to plate', f"T.ti({pc}).item.items.includes('{iid}')&&!T.pl({slot}).hold")


async def recipe_flow(A, slot, lv, rid):
    tag = f'k{lv} r{rid}'
    items = await H.evaluate("ri=>{const K=window.__k,G=K.G;G.orders=[{r:K.LV.recipes[ri],t:900,lim:900,a:1,id:1000+ri}];for(const t of G.tiles){if(t.t==='plates')t.n=Math.max(t.n,3);if(t.t==='counter'&&t.item&&t.item.k!=='ext')t.item=null}return K.LV.recipes[ri].items}", rid)
    await converge(f'{tag} setup')
    rack = await q(A, "T.find(t=>t.t==='plates'&&t.side===0)[0]")
    n0 = await q(H, f"T.ti({rack}).n")
    await act(A, f"T.goTo({rack});T.grab()", f'{tag} take plate', f"T.pl({slot}).hold&&T.pl({slot}).hold.k==='plate'&&T.ti({rack}).n==={n0-1}")
    pc = await q(A, "T.free('counter')")
    await act(A, f"T.goTo({pc});T.grab()", f'{tag} plate on counter', f"T.ti({pc}).item&&T.ti({pc}).item.k==='plate'")
    for iid in items:
        await prep_and_add(A, slot, lv, rid, iid, pc)
    await act(A, f"T.goTo({pc});T.grab()", f'{tag} pick up dish', f"T.pl({slot}).hold&&T.pl({slot}).hold.items.length==={len(items)}")
    sc0 = await q(H, "window.__k.G.score[0]")
    srv = await q(A, "T.find(t=>t.t==='serve')[0]")
    await act(A, f"T.goTo({srv});T.grab()", f'{tag} serve', f"window.__k.G.score[0]>{sc0}&&!T.pl({slot}).hold&&!window.__k.G.orders.some(o=>o.id==={1000+rid})")


async def extras(A, slot):
    # kitchen 0 is running (burger diner)
    print(' extra actions', flush=True)
    await H.evaluate("()=>{const G=window.__k.G;G.orders=[];for(const t of G.tiles){t.fire=0;const hd=window.__k.holderOf(t);if(hd&&hd.item&&hd.item.burnt)hd.item=null;if(t.t==='plates')t.n=3;if(t.t==='counter'&&t.item&&t.item.k!=='ext')t.item=null}}")
    await converge('extras setup')
    bun = await q(A, "T.find(t=>t.t==='crate'&&t.ing==='bun')[0]")
    tom = await q(A, "T.find(t=>t.t==='crate'&&t.ing==='tomato')[0]")
    rack = await q(A, "T.find(t=>t.t==='plates')[0]")
    trash = await q(A, "T.find(t=>t.t==='trash')[0]")
    srv = await q(A, "T.find(t=>t.t==='serve')[0]")
    await act(A, f"T.goTo({bun});T.grab()", 'pick bun', f"T.pl({slot}).hold.id==='bun'")
    await act(A, f"T.goTo({bun});T.grab()", 'return bun to crate', f"!T.pl({slot}).hold")
    n = await q(H, f"T.ti({rack}).n")
    await act(A, f"T.goTo({rack});T.grab()", 'take plate', f"T.pl({slot}).hold.k==='plate'&&T.ti({rack}).n==={n-1}")
    await act(A, f"T.goTo({rack});T.grab()", 'return plate to rack', f"!T.pl({slot}).hold&&T.ti({rack}).n==={n}")
    await act(A, f"T.goTo({bun});T.grab()", 'pick bun again', f"T.pl({slot}).hold.id==='bun'")
    await act(A, f"T.goTo({rack});T.grab()", 'bun straight onto a new plate', f"T.pl({slot}).hold.k==='plate'&&T.pl({slot}).hold.items[0]==='bun'")
    await act(A, f"T.goTo({trash});T.grab()", 'trash plate contents', f"T.pl({slot}).hold.k==='plate'&&T.pl({slot}).hold.items.length===0")
    await act(A, f"T.goTo({bun});T.grab()", 'holding plate, take bun from crate', f"T.pl({slot}).hold.items[0]==='bun'")
    await act(A, f"T.goTo({srv});T.grab()", 'serve a dish nobody ordered', f"T.pl({slot}).hold&&T.pl({slot}).hold.items[0]==='bun'")
    await act(A, f"T.goTo({rack});T.grab()", 'try returning a full plate', f"T.pl({slot}).hold&&T.pl({slot}).hold.items.length===1")
    await act(A, f"T.goTo({trash});T.grab()", 'trash again', f"T.pl({slot}).hold.items.length===0")
    await act(A, f"T.goTo({rack});T.grab()", 'return empty plate', f"!T.pl({slot}).hold")
    await act(A, f"T.goTo({tom});T.grab()", 'pick tomato', f"T.pl({slot}).hold.id==='tomato'")
    await act(A, f"T.goTo({trash});T.grab()", 'trash ingredient', f"!T.pl({slot}).hold")
    # counter place / pick, rapid alternation
    c = await q(A, "T.free('counter')")
    await act(A, f"T.goTo({tom});T.grab()", 'pick tomato', f"T.pl({slot}).hold.id==='tomato'")
    for k in range(7):
        await A.evaluate(f"()=>{{T.goTo({c});T.grab()}}")
        await asyncio.sleep(0.03)
    await converge('rapid put down / pick up x7')
    ok(await q(H, f"!T.pl({slot}).hold&&T.ti({c}).item&&T.ti({c}).item.id==='tomato'"), 'rapid put/pick ends with tomato on counter')
    # rapid chopping without waiting
    b = await q(A, "T.free('chop')")
    await act(A, f"T.goTo({c});T.grab()", 'pick tomato from counter', f"T.pl({slot}).hold.id==='tomato'")
    await act(A, f"T.goTo({b});T.grab()", 'tomato on board', f"T.ti({b}).item.id==='tomato'")
    for k in range(6):
        await A.evaluate("()=>T.use()")
        await asyncio.sleep(0.03)
    await converge('rapid chop x6')
    ok(await q(H, f"T.ti({b}).item.s===1&&T.ti({b}).prog===0"), 'rapid chopping registers all 6 chops')
    await act(A, "T.use()", 'extra chop on finished food', f"T.ti({b}).item.s===1")
    await act(A, "T.grab()", 'pick chopped tomato', f"T.pl({slot}).hold.s===1")
    # throw onto counter (island at row 4, cols 5-9)
    await H.evaluate("()=>{const G=window.__k.G;for(const t of G.tiles)if(t.t==='counter'&&t.y===4&&t.item&&t.item.k!=='ext')t.item=null}")
    await converge('clear island')
    await act(A, "T.at(2.5,4.5,1,0);T.use()", 'throw onto counter', "window.__k.G.tiles[4*15+5].item&&window.__k.G.tiles[4*15+5].item.id==='tomato'", timeout=20)
    await act(A, "T.goTo(4*15+5);T.grab()", 'pick thrown tomato', f"T.pl({slot}).hold&&T.pl({slot}).hold.id==='tomato'")
    # throw caught by the other chef
    other = 1 - slot
    await (H if A is C else C).evaluate("()=>{const p=T.me();p.x=6.5;p.y=6.5;p.safe=[6.5,6.5];p.hold=null}")
    await asyncio.sleep(0.5)
    await act(A, "T.at(2.5,6.5,1,0);T.use()", 'throw to teammate', f"T.pl({other}).hold&&T.pl({other}).hold.id==='tomato'", timeout=20)
    O = H if A is C else C
    await act(O, f"T.goTo({trash});T.grab()", 'teammate trashes the caught tomato', f"!T.pl({other}).hold")
    await O.evaluate("()=>{const p=T.me();p.x=12.5;p.y=5.5;p.safe=[12.5,5.5]}")
    await asyncio.sleep(0.6)
    # throw to floor, pick up from floor, drop on floor
    await act(A, f"T.goTo({tom});T.grab()", 'pick tomato', f"T.pl({slot}).hold.id==='tomato'")
    await act(A, "T.at(1.5,1.5,1,0);T.use()", 'throw to floor', "window.__k.G.floor.length===1", timeout=20)
    fx, fy = await q(H, "[window.__k.G.floor[0].x,window.__k.G.floor[0].y]")
    await act(A, f"T.at({fx}-0.55,{fy},1,0);T.grab()", 'pick item off floor', f"T.pl({slot}).hold&&window.__k.G.floor.length===0")
    await act(A, "T.at(3.5,5.5,0,1);T.grab()", 'drop item on floor', f"!T.pl({slot}).hold&&window.__k.G.floor.length===1")
    await act(A, "T.at(3.5,5.5,0,1);T.grab()", 'pick it back up', f"T.pl({slot}).hold&&window.__k.G.floor.length===0")
    await act(A, f"T.goTo({trash});T.grab()", 'trash it', f"!T.pl({slot}).hold")
    # fire + extinguisher
    await H.evaluate("()=>{const t=window.__k.G.tiles[0*15+6];t.item=null;window.__k.ignite(t)}")
    await converge('fire starts')
    ok(await q(C, "window.__k.G.tiles[6].fire>0"), 'joiner sees the fire')
    await act(A, "T.goTo(3*15+7);T.grab()", 'pick extinguisher', f"T.pl({slot}).hold&&T.pl({slot}).hold.k==='ext'")
    await act(A, "T.at(6.5,1.5,0,-1);T.use();T.use();T.use()", 'spray fire x3', "window.__k.G.tiles[6].fire===0")
    await act(A, "T.goTo(3*15+7);T.grab()", 'put extinguisher back', f"!T.pl({slot}).hold&&window.__k.G.tiles[3*15+7].item.k==='ext'")
    # dirty plates and sink
    await H.evaluate("()=>{const G=window.__k.G;for(const t of G.tiles)if(t.t==='dirty')t.n=2}")
    await converge('dirty plates returned')
    d = await q(A, "T.find(t=>t.t==='dirty')[0]")
    sink = await q(A, "T.find(t=>t.t==='sink')[0]")
    rn = await q(H, f"T.ti({rack}).n")
    await act(A, f"T.goTo({d});T.grab()", 'pick dirty plates', f"T.pl({slot}).hold.k==='dirty'&&T.pl({slot}).hold.n===2")
    await act(A, f"T.goTo({sink});T.grab()", 'dirty plates into sink', f"T.ti({sink}).n===2&&!T.pl({slot}).hold")
    for k in range(8):
        await act(A, "T.use()", f'wash {k+1}/8', f"T.ti({sink}).n==={2-(k+1)//4}")
    ok(await q(H, f"T.ti({rack}).n==={rn+2}"), 'washed plates go back to the rack')
    # dash into walls from many spots
    spots = [(1.5, 1.5, -1, 0), (1.5, 1.5, 0, -1), (13.5, 6.5, 1, 0), (13.5, 6.5, 0, 1), (4.5, 2.5, 1, 0), (4.5, 5.5, 1, 0), (10.5, 3.5, -1, 0), (7.5, 2.5, 0, 1), (7.5, 5.5, 0, -1), (1.5, 6.5, -1, 1)]
    for (x, y, fx_, fy_) in spots:
        await A.evaluate(f"()=>{{T.at({x},{y},{fx_},{fy_});T.me().dashCd=0;T.dash()}}")
        await asyncio.sleep(0.45)
        okc = await q(A, "window.__k.onFloor(T.me().x,T.me().y)")
        ok(okc, f'dash from {x},{y} stays on the floor (at {await q(A, "[T.me().x,T.me().y]")})')
    await asyncio.sleep(0.6)
    ok(await q(H, f"!!T.pl({slot})&&window.__k.onFloor(T.pl({slot}).x,T.pl({slot}).y)"), 'host still sees the dashing chef on the floor')
    if A is C:
        hx, hy = await q(H, f"[T.pl({slot}).x,T.pl({slot}).y]")
        cx, cy = await q(C, "[T.me().x,T.me().y]")
        ok(abs(hx - cx) < .3 and abs(hy - cy) < .3, f'host and joiner agree where the joiner is ({hx:.2f},{hy:.2f}) vs ({cx:.2f},{cy:.2f})')


async def spread_test(lv):
    """A fire left alone spreads along the counters; put out every flame, then nothing may come back."""
    print(f'  spreading fire (kitchen {lv})', flush=True)
    A, slot = C, 1
    await H.evaluate("()=>{const G=window.__k.G;for(const t of G.tiles){t.fire=0;if(t.t==='counter'&&t.item&&t.item.k!=='ext')t.item=null}}")
    await converge('spread setup')
    start = await q(H, "window.__k.G.grid[7][4].i")
    await H.evaluate(f"()=>window.__k.ignite(T.ti({start}))")
    await asyncio.sleep(16)
    n = await q(H, "window.__k.G.tiles.filter(t=>t.fire>0).length")
    ok(n >= 2, f'fire spread to more tiles ({n})')
    ext = await q(A, "T.find(t=>t.item&&t.item.k==='ext')[0]")
    await act(A, f"T.goTo({ext});T.grab()", 'pick extinguisher', f"T.pl({slot}).hold&&T.pl({slot}).hold.k==='ext'")
    for k in range(60):
        fires = await q(H, "window.__k.G.tiles.filter(t=>t.fire>0).map(t=>t.i)")
        if not fires:
            break
        f = fires[0]
        if await q(A, f"!!T.adj(T.ti({f}))"):
            await A.evaluate(f"()=>{{T.goTo({f});T.use()}}")
        else:
            await A.evaluate(f"()=>{{const t=T.ti({f}),G=window.__k.G;for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){{const x=t.x+a,y=t.y+b;if(G.grid[y]&&G.grid[y][x]&&G.grid[y][x].t==='floor'){{T.at(x+.5,y+.5,-a/1.414,-b/1.414);break}}}}T.use()}}")
        await asyncio.sleep(0.25)
    await converge('all fires out')
    ok(await q(H, "window.__k.G.tiles.every(t=>!(t.fire>0))"), f'every spreading flame put out (after {k} sprays)')
    await asyncio.sleep(15)
    ok(await q(H, "window.__k.G.tiles.every(t=>!(t.fire>0))"), 'no flame comes back within 15 s')
    ok(await q(C, "window.__k.G.tiles.every(t=>!(t.fire>0))"), 'joiner sees no flames either')
    await act(A, f"T.goTo({ext});T.grab()", 'put extinguisher back', f"!T.pl({slot}).hold")


async def fire_tests(lv, kind=None):
    """Real fires: burnt food left on the heat catches fire. Put it out, make sure it stays out, clean up."""
    print(f' fire tests (kitchen {lv})', flush=True)
    A, slot = C, 1
    await H.evaluate("()=>{const G=window.__k.G;G.orders=[];for(const t of G.tiles){t.fire=0;if(t.t==='counter'&&t.item&&t.item.k!=='ext')t.item=null}}")
    await converge('fire setup')
    if kind is None:
        kind = await q(H, "window.__k.LV.cook[0]")
    print(f'  fire on the {kind}', flush=True)
    stn = await q(H, f"T.find(t=>t.t==='cook'&&t.kind==='{kind}')[0]")
    ing = await q(H, f"Object.keys(window.__k.LV.ings).find(k=>window.__k.LV.ings[k].steps.includes('{kind}'))")
    s_done = await q(H, f"window.__k.LV.ings['{ing}'].steps.length")
    await H.evaluate(f"()=>{{const K=window.__k,t=T.ti({stn}),it={{k:'ing',id:'{ing}',s:{s_done},burnt:true}};if(K.MOV['{kind}'])t.item={{k:'vessel',kind:'{kind}',item:it,prog:0,done:0,bt:0,warn:0}};else{{t.item=it;t.bt=0}}}}")
    await wait_until(H, f"T.ti({stn}).fire>0", 10, f'burnt {ing} on the {kind} catches fire')
    await converge('fire visible to both')
    ext = await q(A, "T.find(t=>t.item&&t.item.k==='ext')[0]")
    await act(A, f"T.goTo({ext});T.grab()", 'pick extinguisher', f"T.pl({slot}).hold&&T.pl({slot}).hold.k==='ext'")
    await act(A, f"T.goTo({stn});T.use();T.use();T.use()", 'spray x3', f"T.ti({stn}).fire===0")
    await asyncio.sleep(15)
    ok(await q(H, f"T.ti({stn}).fire===0"), f'{kind} fire stays out for 15 s with the burnt food still there')
    ok(await q(C, f"T.ti({stn}).fire===0"), f'joiner also sees the {kind} fire stay out')
    spot = await q(A, "T.free('counter')")
    await act(A, f"T.goTo({spot});T.grab()", 'put extinguisher down', f"!T.pl({slot}).hold")
    trash = await q(A, "T.find(t=>t.t==='trash')[0]")
    mov = await q(H, f"!!window.__k.MOV['{kind}']")
    if mov:
        await act(A, f"T.goTo({stn});T.grab()", f'lift burnt {kind}', f"T.pl({slot}).hold&&T.pl({slot}).hold.k==='vessel'&&T.pl({slot}).hold.item.burnt")
        await act(A, f"T.goTo({trash});T.grab()", f'empty burnt {kind} into trash', f"T.pl({slot}).hold.k==='vessel'&&!T.pl({slot}).hold.item")
        await act(A, f"T.goTo({stn});T.grab()", f'put {kind} back', f"T.ti({stn}).item&&T.ti({stn}).item.k==='vessel'&&!T.ti({stn}).item.item")
    else:
        await act(A, f"T.goTo({stn});T.grab()", 'pick up burnt food', f"T.pl({slot}).hold&&T.pl({slot}).hold.burnt&&!T.ti({stn}).item")
        await act(A, f"T.goTo({trash});T.grab()", 'trash burnt food', f"!T.pl({slot}).hold")
    await asyncio.sleep(6)
    ok(await q(H, f"T.ti({stn}).fire===0"), f'no new fire after cleaning the {kind}')
    # fresh burnt food left on the heat starts a new fire, which can be put out again
    await H.evaluate(f"()=>{{const K=window.__k,t=T.ti({stn}),it={{k:'ing',id:'{ing}',s:{s_done},burnt:true}};if(K.MOV['{kind}'])t.item.item=it;else{{t.item=it}}if(K.holderOf(t))K.holderOf(t).bt=0}}")
    await wait_until(H, f"T.ti({stn}).fire>0", 10, 'second fire starts')
    await act(A, f"T.goTo({spot});T.grab()", 'pick extinguisher again', f"T.pl({slot}).hold&&T.pl({slot}).hold.k==='ext'")
    await act(A, f"T.goTo({stn});T.use();T.use();T.use()", 'spray x3 again', f"T.ti({stn}).fire===0")
    await asyncio.sleep(12)
    ok(await q(H, f"T.ti({stn}).fire===0"), 'second fire also stays out for 12 s')
    # spreading fire: two neighbouring tiles burning, both can be put out
    nb = await q(H, f"(()=>{{const t=T.ti({stn});return [[1,0],[-1,0]].map(([a])=>window.__k.G.grid[t.y][t.x+a]).find(n=>n&&n.t!=='floor'&&n.t!=='wall'&&n.t!=='serve').i}})()")
    await H.evaluate(f"()=>{{const K=window.__k;K.ignite(T.ti({nb}))}}")
    await converge('neighbour fire')
    await act(A, f"T.goTo({nb});T.use();T.use();T.use()", 'spray neighbour fire', f"T.ti({nb}).fire===0")
    await act(A, f"T.goTo({stn});T.use();T.use();T.use();T.use()", 'spray original again', f"T.ti({stn}).fire===0")
    await asyncio.sleep(10)
    ok(await q(H, f"T.ti({nb}).fire===0&&T.ti({stn}).fire===0"), 'both fires stay out for 10 s')
    await act(A, f"T.goTo({ext});T.grab()", 'put extinguisher back where it was', f"!T.pl({slot}).hold&&T.ti({ext}).item&&T.ti({ext}).item.k==='ext'")
    if mov:
        await act(A, f"T.goTo({stn});T.grab()", f'lift burnt {kind} again', f"T.pl({slot}).hold&&T.pl({slot}).hold.k==='vessel'")
        await act(A, f"T.goTo({trash});T.grab()", f'empty it', f"!T.pl({slot}).hold.item")
        await act(A, f"T.goTo({stn});T.grab()", f'put {kind} back again', f"!T.pl({slot}).hold&&!T.ti({stn}).item.item")
    else:
        await act(A, f"T.goTo({stn});T.grab()", 'pick up burnt food again', f"T.pl({slot}).hold&&T.pl({slot}).hold.burnt")
        await act(A, f"T.goTo({trash});T.grab()", 'trash it', f"!T.pl({slot}).hold")
    await asyncio.sleep(5)
    ok(await q(H, "window.__k.G.tiles.every(t=>!(t.fire>0))"), 'kitchen has no fires after cleanup')


async def hiccups():
    print(' connection hiccups', flush=True)
    tom = await q(C, "T.find(t=>t.t==='crate'&&t.ing==='tomato')[0]")
    # joiner loses its outgoing connection for 3 seconds but keeps acting
    await C.evaluate("()=>{window.__block=true}")
    await C.evaluate(f"()=>{{T.goTo({tom});T.grab()}}")
    await asyncio.sleep(3)
    await C.evaluate("()=>{window.__block=false}")
    await converge('action during a 3 s outage arrives afterwards', 20)
    ok(await q(H, "T.pl(1)&&T.pl(1).hold&&T.pl(1).hold.id==='tomato'"), 'pickup made during the outage registers on the host')
    # host drops the joiner's link entirely (simulates a dropped connection): chef must stay and relink
    await H.evaluate("()=>{const K=window.__k;for(const l of K.NET.links.values())if(l.slot===1)K.dropLink(l)}")
    ok(await q(H, "!!T.pl(1)"), 'joiner chef stays in the kitchen after a dropped connection')
    await wait_until(H, "[...window.__k.NET.links.values()].some(l=>l.slot===1)", 20, 'joiner reconnects automatically')
    ok(await q(C, "!!T.me()"), 'joiner still sees their own chef')
    await act(C, f"T.goTo({tom});T.grab()", 'joiner can act after reconnecting', "T.pl(1)&&!T.pl(1).hold")


async def main():
    global H, C
    async with async_playwright() as p:
        b = await p.chromium.launch()
        errs = []
        pages = []
        for name in ('host', 'joiner'):
            ctx = await b.new_context(viewport={'width': 844, 'height': 390}) if not pages else pages[0].context
            if not pages:
                await ctx.add_init_script(f"window.__net={json.dumps(CFG)};" + HELP)
                async def r1(r): await r.fulfill(body=MOCKP, content_type='application/javascript')
                async def r2(r): await r.fulfill(body=MOCKM, content_type='application/javascript')
                async def r3(r): await r.fulfill(body=SRC, content_type='application/javascript')
                await ctx.route('**/lib/peerjs.min.js*', r1)
                await ctx.route('**/lib/mqtt.min.js*', r2)
                await ctx.route('**/game.js*', r3)
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e, n=name: errs.append(f'{n}: {e}'))
            pages.append(pg)
        H, C = pages
        await H.goto('http://localhost:8765/')
        await H.wait_for_timeout(500)
        await H.click('.mode[data-m=online]')
        await H.fill('#onName', 'Host')
        await H.click('#onCreate')
        await wait_until(H, "!document.getElementById('lobby').hidden", 15, 'room opens')
        code = await H.text_content('#lbCode')
        await C.goto(f'http://localhost:8765/?room={code}')
        await wait_until(C, "!!(window.__k.NET.joined)", 30, 'joiner joins')
        print(f'[{SCEN}] joined via', await q(C, "window.__k.NET.via"), flush=True)
        t0 = time.time()
        kitchens = range(await q(H, 'window.__k.LEVELS.length')) if ONLY == 'all' else [int(ONLY)]
        for lv in kitchens:
            await start_round(lv)
            nr = await q(H, "window.__k.LV.recipes.length")
            print(f' kitchen {lv} ({await q(H, "window.__k.LV.n")}): {nr} recipes, joiner cooking', flush=True)
            if ONLY2 != 'fire':
                for rid in range(nr):
                    await recipe_flow(C, 1, lv, rid)
            for kd in await q(H, "[...new Set(window.__k.LV.cook)]"):
                await fire_tests(lv, kd)
            if lv in (0, 4):
                await spread_test(lv)
            if ONLY2 == 'fire':
                continue
            if lv == 0:
                await extras(C, 1)
                print(' host cooking a recipe', flush=True)
                await C.evaluate("()=>T.at(12.5,3.5,0,1)")
                await asyncio.sleep(0.6)
                await recipe_flow(H, 0, lv, 1)
                await extras(H, 0)
                await C.evaluate("()=>T.at(4.5,5.5,0,1)")
                await H.evaluate("()=>{const h=T.me();h.x=12.5;h.y=5.5;h.safe=[12.5,5.5]}")
                await asyncio.sleep(0.6)
                await hiccups()
        print(f'[{SCEN}] {passed} checks passed, {len(fails)} failed, page errors: {len(errs)}, {time.time()-t0:.0f}s', flush=True)
        for e in errs[:10]:
            print('  PAGE ERROR', e)
        await b.close()

asyncio.run(main())
