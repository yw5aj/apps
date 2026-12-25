# Lighting contract (from SKY/RENDER, applies to everybody who makes materials)
1. NO PointLight/SpotLight from any module. SKY patches three's shader chunks: every lit material (Standard/Lambert/Phong with fog on) receives a ground-projected night glow map.
   PROPS exposes `ctx.props.lamps = [{x,z,r?:14,color?:'#ffb765',i?:1}]` at creation. Others call `ctx.sky?.addGlow?.(x,z,r,color,intensity)` during boot (shopfronts, ship, plaza, stalls).
2. The player's headlight cone is one shader light in SKY, reading `ctx.player.vehicle` {pos,yaw,halfL,lights}. VEHICLES only make lamp meshes emissive (+ cheap additive beam cards).
3. Units: pre-exposed. Emissive 1.0 ≈ display white; 2–4 blooms like neon. Scale night emissives by the shared `ctx.sky.uniforms.uNight.value`.
4. Custom ShaderMaterials: include the standard fog chunks and merge UniformsLib.fog (they then get sun-tinted haze). Additive glows: fog:false. Never tonemap or sRGB-encode yourself; the scene renders to a linear HDR target.
5. `ctx.sky.uniforms` also has uSunColor, uGlowMap, uGlowRect; `ctx.sky.glsl.sky` holds GLSL `vec3 skyRadiance(vec3 dir)` for reflections (WATER).
6. Backdrop beyond the playable box belongs to SKY. LANDMARKS cranes stay inside or right at the edge.
