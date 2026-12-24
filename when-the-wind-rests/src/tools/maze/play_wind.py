exec(open('/home/claude/apps/when-the-wind-rests/src/tools/maze/drive.py').read())
R,L_,U,D=['ArrowRight'],['ArrowLeft'],['ArrowUp'],['ArrowDown']
pg=open_('index.html?map=maze_wind&spawn=start&flags=c1_kailu,c1_print&ch=1&party=xiaoman&lv=3&shot=1&q=low&fast=1&autoplay=1&pick=0',640,360)
js(pg,"game.S.inv.rushan=2; window.__bt=[]; game.battle=async(t,o)=>{__bt.push(t+(o?.ambush||\"\")); return {win:true,exp:0,drops:{}}}")
def F(k): return st(pg)['f'].get(k)
settle(pg); print('进场', st(pg)['x'], F('c1_maze_in'))
print('走到情侣', hold(pg,R,"game.S.flags.c1_maze_couple"), F('c1_loop')); settle(pg)
print('走到阿云', hold(pg,R,"game.S.flags.c1_maze_ayun",900), F('c1_loop'), 'e1', F('won:maze_wind:e1')); settle(pg); s=st(pg); print(s['x'], 'party', js(pg,"game.S.party.map(p=>p.id).join()"))
print('顺风试一次', hold(pg,R,"game.eng.player.x>39||game.eng.player.x<3",900)); 
print('往西', hold(pg,L_,"game.S.flags.c1_room=='b1'",900)); settle(pg); print(st(pg)['x'],st(pg)['z'])
def cross(room,first,ans,nxt):
    c={'b1':(-44,18),'b2':(0,18),'c1':(-44,-22),'c2':(0,-22),'c3':(44,-22)}[room]
    K={'n':U,'s':D,'e':R,'w':L_}
    for d in [first,ans]:
        go(pg,c[0],c[1]); s=st(pg)
        if abs(s['x']-c[0])>1 or abs(s['z']-c[1])>1: go(pg,c[0],c[1])
        before=F('c1_wrong_'+room) or 0
        n=hold(pg,K[d],f"game.S.flags.c1_room!='{room}'||(game.S.flags.c1_wrong_{room}||0)>{before}",500); settle(pg); s=st(pg); print(' ',room,d,'帧',n,'→',s['f']['c1_room'],round(s['x'],1),round(s['z'],1))
cross('b1','w','n','b2'); cross('b2','n','e','rest')
settle(pg); go(pg,44,17); settle(pg); print('听众', F('c1_maze_fan'), 'fan_note', F('fan_note'))
if not F('c1_maze_fan'): go(pg,46,17.2); settle(pg); print('听众2', F('c1_maze_fan'))
go(pg,41,19); tick(pg,4); print('near',st(pg)['near']); act(pg); print('歇完 hp', js(pg,"JSON.stringify(game.S.party.map(p=>p.hp))"), js(pg,"!!localStorage.getItem('dengfengting.save.auto')"))
go(pg,44,16); hold(pg,U,"game.S.flags.c1_room=='c1'"); settle(pg)
cross('c1','e','w','c2'); cross('c2','w','n','c3'); cross('c3','n','s','end')
settle(pg); print('end',st(pg)['x'],st(pg)['z']); hold(pg,U,"game.S.flags.c1_maze_band"); settle(pg); print('band',F('c1_maze_band'), js(pg,"''+[game.eng.map.id]"))
hold(pg,U,"game.S.map!='maze_wind'",1500); settle(pg); s=st(pg); print('最后', s['map'], 'boss', s['f'].get('c1_boss'), [k for k in s['f'] if k.startswith('won')], 'stamps', js(pg,"game.S.stamps.join()"), js(pg,"game.S.party.map(p=>p.id+p.lv).join()"))
print(js(pg,'__bt.join()'))
