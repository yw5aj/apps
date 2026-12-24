// 界面测试用的空地图（发布时可删）：各种互动各放一个
export default {
  id: '_ui', name: '大理古城', sub: '人民路', place: 'gucheng', size: [40, 30], tod: 'golden', wind: [1, 0, .5], music: 'oldtown',
  spawns: { default: { x: 0, z: 3, face: 'n' }, door: { x: 5, z: 3, face: 'w' } }, points: { p1: [-2, 0, 's'] },
  build(ctx) {
    if (!ctx.eng.stub) {
      const { THREE, env, scene } = ctx; ctx.height(() => 0)
      scene.add(env.makeGround({ layers: ['grass', 'dirt', 'sand', 'gravel'], splat: () => ({}) }), env.makeSky(), env.makeMountains(), env.makeClouds({ count: 5 }))
    }
    ctx.npc({ id: 'xiaoman', char: 'xiaoman', x: 1.6, z: 1, face: 's', name: '小满' }); ctx.npc({ id: 'ayun', char: 'ayun', x: -2, z: 1, face: 's', name: '阿云' })
    ctx.npc({ id: 'cat_moyu', char: 'cat', x: 4, z: 4, face: 's' }); ctx.bench({ id: 'caicun', x: -5, z: 3, face: 'n', view: { pull: 1 } })
    ctx.interact({ id: 'sign', x: 0, z: -2, label: '布告栏', text: '寻人：弹吉他的一位，欠房租。——房东' })
    ctx.trigger({ id: 'gate', x: 0, z: -7, w: 6, d: 2 }); ctx.enemy({ id: 'e1', troop: 'xunhuan_1', x: 9, z: -4, patrol: [[9, -4], [12, -4]] })
  },
  on: {
    enter: { scene: 't_enter', if: 'withenter' }, trigger: { gate: 't_long' }, talk: { xiaoman: 't_npc', ayun: [{ scene: 't_long', if: 'nope' }, g => g.ui.toast('阿云看着湖')] },
  },
}
