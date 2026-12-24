exec(open('/home/claude/apps/when-the-wind-rests/src/tools/maze/drive.py').read())
pg=open_('index.html?map=maze_dye&spawn=start&flags=c2_kailu&ch=2&party=xiaoman,ayun&lv=6&shot=1&q=low&fast=1&autoplay=1&pick=0',640,360)
js(pg,"window.__bt=[]; game.battle=async(t,o)=>{__bt.push(t+(o?.ambush||'')); return {win:true,exp:0,drops:{}}}; window.__toast=[]; const T=game.ui.toast; game.ui.toast=(t,m)=>{__toast.push(t);T(t,m)};0")
f=lambda k: st(pg)['f'].get(k)
C=2.8; X=lambda c:(c-6)*C; Z=lambda r:(r-15)*C
def G_(c,r):
    for _ in range(6):
        s=go(pg,X(c),Z(r)); settle(pg)
        if abs(s['x']-X(c))<.9 and abs(s['z']-Z(r))<.9: return True
    s=st(pg); return (round(s['x']/C+6,2),round(s['z']/C+15,2))
def use(id,c,r,n=1,pick=None):
    ok=G_(c,r)
    if pick is not None: js(pg,f"game.ui.opts.pick={pick}")
    for i in range(n):
        tick(pg,3); 
        if st(pg)['near']!=id: print('   near?',st(pg)['near'],'want',id,ok)
        act(pg)
    s=f; print(' ',id,'x',n,'→',{k:f(k) for k in ('c2_v','c2_wet','c2_p','c2_open','c2_df')}, js(pg,"__toast.slice(-1)[0]"))
settle(pg); print('进场', {k:f(k) for k in ('c2_maze_in','c2_v','c2_open')})
hold(pg,['ArrowUp'],"game.eng.player.z<%f"%Z(25.4)); settle(pg); print('same',f('c2_maze_same'),st(pg)['x'],st(pg)['z'])
G_(5,25); settle(pg); print('same',f('c2_maze_same')); print(G_(7,22.4))
use('door_d2',8,20.9); use('wash_y1',6.2,21.6,2); use('door_d2',8,20.9); print('去二院',G_(8,19.2)); settle(pg); G_(6,19); print('chain',f('c2_maze_chain'))
use('dip_y2',7.6,19.05,3); use('door_d5',7,17); use('air_y2',5.6,17.4,2); use('door_d5',7,17); print('三院',G_(8.4,14.4)); settle(pg); print('baby',f('c2_maze_baby'))
use('sit',9,15); use('door_dw',9,13,1,0); use('door_dw',9,13,1,2); G_(9,11); print(G_(7,11)); settle(pg); print('wash',f('c2_maze_wash')); print(G_(4,9.5))
use('door_dp',3,8); use('wash_y4',2.5,9.8,4); use('tie_y4',4.9,8.65); use('dip_y4',2.3,8.65,3); use('door_dp',3,8); print('末院',G_(3.4,6))
use('wash_y5',3.6,5.45,2); use('tie_y5',8.6,5.5,1,0); use('dip_y5',2.5,5.5,2); use('air_y5',10,5.8); use('door_df',6,5,1,1); use('door_df',6,5,1,0); use('door_df',6,5,1,2); snap(pg,'p4_df')
js(pg,"game.ui.opts.pick=0"); print('软布', G_(9,4)); use('chest_s2',9,4.3); 
hold(pg,['ArrowDown'],"game.eng.player.z>%f"%Z(5.2),60); G_(6,5); hold(pg,['ArrowUp'],"game.S.map!='maze_dye'",900); settle(pg); s=st(pg); print('最后',s['map'],f('c2_boss'),js(pg,"__bt.join()"),js(pg,"JSON.stringify(game.S.inv)"))
