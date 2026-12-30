import * as T from './three.module.min.js'

export function build(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'})
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(40,1,.1,420)
  scene.background=new T.Color(0x080b10)
  scene.fog=new T.FogExp2(0x080b10,.004)
  let seed=73421
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const V=(...p)=>new T.Vector3(...p)
  const dust=[]
  for(let i=0;i<4700;i++)dust.push(...V(rand()-.5,rand()-.5,rand()-.5).setLength(210).toArray())
  const stars=new T.BufferGeometry()
  stars.setAttribute('position',new T.Float32BufferAttribute(dust,3))
  scene.add(new T.Points(stars,new T.PointsMaterial({color:0xbcb8ad,size:.37,transparent:true,opacity:.41,fog:false})))

  // Layered stone albedo and height, tileable at each octave.
  const tile=document.createElement('canvas')
  tile.width=tile.height=512
  const ctx=tile.getContext('2d'), layer=document.createElement('canvas')
  for(let n=8;n<=512;n*=2){
    layer.width=layer.height=n
    const c=layer.getContext('2d')
    for(let i=0;i<n*n;i++){
      const l=rand()*220|0
      c.fillStyle='rgb('+l+','+l+','+l+')'
      c.fillRect(i%n,i/n|0,1,1)
    }
    ctx.globalAlpha=n===8?1:.36
    ctx.drawImage(layer,0,0,512,512)
  }
  const map=new T.CanvasTexture(tile)
  map.wrapS=map.wrapT=T.RepeatWrapping
  const stone=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.13,vertexColors:true,roughness:.84})
  const positions=[],colors=[],uv=[]
  const rad=Math.PI/180
  function block(a,b,r,R,z,h,colour,shift=V(),tilt=0){
    const vertices=[]
    for(const k of [z,z+h])for(const radius of [r,R])for(const angle of [a,b]){
      const theta=(angle+rand()*.24)*rad
      vertices.push(V(Math.cos(theta)*radius,Math.sin(theta)*radius,k+rand()*.06)
        .applyAxisAngle(V(0,1,0),tilt).add(shift))
    }
    for(const face of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]){
      const [A,B,,D]=face.map(i=>vertices[i])
      const u=A.distanceTo(B)*.43,v=A.distanceTo(D)*.43
      const pigment=new T.Color(colour).multiplyScalar(.56+rand()*.8)
      for(const i of [0,1,2,0,2,3]){
        positions.push(...vertices[face[i]].toArray())
        colors.push(...pigment.toArray())
        uv.push(i===1||i===2?u:0,i>1?v:0)
      }
    }
  }
  const dark=0x39434e, pale=0xaba697, rust=0xb46b42
  for(const [start,end] of [[12,104],[112,198],[212,288],[296,322]]){
    for(let a=start;a<end-.5;){
      const b=Math.min(end,a+3+rand()*6), depth=1.6+1.6*rand()
      block(a,b,6.75,9.84,-depth/2,depth,dark)
      for(const [r,R,col] of [[6.7,7.12,pale],[7.16,7.48,dark],[7.5,7.64,rust],[7.69,9.38,rand()<.24?pale:dark],[9.42,10,dark]]){
        const top=depth/2+rand()*.46
        block(a,b-.16,r,R,-depth/2-.1,top+depth/2+.1,col)
        if(R===9.38){
          for(let j=0;j<6;j++){
            const x=a+(b-a)*rand()
            block(x,Math.min(b,x+.7),7.76,8+rand()*1.32,top,.06+.23*rand(),j===2?rust:dark)
          }
        }
      }
      if(rand()<.42)block(a,a+.55,6.55,10.17,-1.65,3.55,rust)
      a=b+.12
    }
  }
  for(const [a,h] of [[48,3.4],[166,2.2],[264,1.6]]){
    block(a-3,a+3,6.4,10+h,-2,4,dark)
    block(a-1,a+1,7,9.9+h,2,.18,pale)
    block(a-3,a+3,10,10.34,2,.27,rust)
  }
  const fragments=[[12,3,4],[15,-2,1],[17,4,-3],[20,-4,3],[23,1,-2]]
  fragments.forEach(([x,y,z],i)=>{
    const tilt=i*.32-.6
    const origin=V(x-8*Math.cos(tilt),y,z+8*Math.sin(tilt))
    block(-8,8,6.7,9.5,-1,2,i%2?pale:dark,origin,tilt)
    for(let j=0;j<15;j++){
      const a=-8+j
      block(a,a+.88,6.8+rand(),9.6,1,rand()*.55,j===6?rust:j%4?dark:pale,origin,tilt)
    }
  })
  for(let j=0;j<310;j++){
    const a=rand()*360,r=10+rand()**2*5,s=.025+rand()**4*.22
    block(a,a+s*5,r,r+s,rand()*5-2,s,j%7?dark:pale)
  }
  const geometry=new T.BufferGeometry()
  for(const [key,data,stride] of [['position',positions,3],['color',colors,3],['uv',uv,2]])
    geometry.setAttribute(key,new T.Float32BufferAttribute(data,stride))
  geometry.computeVertexNormals()
  scene.add(new T.Mesh(geometry,stone))

  const crust=map.clone()
  crust.repeat.set(9,5)
  const sphere=new T.SphereGeometry(46,128,96)
  const planet=new T.Mesh(sphere,new T.MeshStandardMaterial({color:0x49505a,map:crust,bumpMap:crust,bumpScale:.9}))
  planet.position.set(0,-58,-48)
  // Broaden the terminator independently of reflected light on the masonry.
  planet.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 surface;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n surface=normal;')
    shader.fragmentShader='varying vec3 surface;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float day=dot(normalize(surface),normalize(vec3(-.82,.73,-.27)));
      outgoingLight=mix(vec3(.0016,.0026,.0048),outgoingLight,smoothstep(-.21,.6,day));
      #include <opaque_fragment>`)
  }
  scene.add(planet)
  const veil=new T.Mesh(sphere,new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying float edge;void main(){vec4 p=modelViewMatrix*vec4(position,1.);edge=1.-max(dot(normalMatrix*normal,normalize(-p.xyz)),0.);gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying float edge;void main(){gl_FragColor=vec4(.74,.73,.68,.62*pow(edge,14.));}'
  }))
  veil.position.copy(planet.position)
  veil.scale.setScalar(1.001)
  scene.add(veil)
  const sun=new T.DirectionalLight(0xffe3bb,5)
  sun.position.set(-5,8,4)
  scene.add(sun,new T.HemisphereLight(0xc3d6ff,0x51392d,1.16))

  const path=[[36,18,105],[27,10,68],[22,9,29],[12,5,12],[30,7,31],
    ...fragments.map(([x,y,z])=>[x+3,y+2,z+7]),[0,35,29],[-32,16,110]]
  const targets=[[0,-12,0],[0,-6,0],[0,0,0],[8,4,1],[9,0,0],...fragments,[0,0,0],[0,-11,0]]
  const curve=points=>new T.CatmullRomCurve3(points.map(p=>V(...p)),false,'catmullrom',.26)
  const rail=curve(path),aim=curve(targets)
  let width,height
  return (a,t,wide)=>{
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    if(width!==w||height!==h){
      width=w;height=h
      renderer.setPixelRatio(Math.min(devicePixelRatio,wide?1.6:1.3))
      renderer.setSize(w,h,false)
    }
    const step=a+t*t*(3-2*t),u=step/(path.length-1)
    const focus=aim.getPoint(u)
    camera.position.copy(rail.getPoint(u))
    camera.lookAt(focus)
    camera.fov=wide?40:Math.min(78,Math.max(49,54*h/w))
    const reverse=Math.max(0,1-Math.abs(3-step))
    camera.setViewOffset(w,h,wide?w*(-.205+.52*reverse):0,wide?0:-h*.035,w,h)
    camera.updateProjectionMatrix()
    sun.intensity=5-4.8*Math.max(0,1-Math.abs(step-10))
    renderer.render(scene,camera)
  }
}