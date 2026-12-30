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
    const field=c.createImageData(n,n)
    for(let i=0;i<n*n;i++){
      const l=rand()*220|0
      field.data[4*i]=field.data[4*i+1]=field.data[4*i+2]=l
      field.data[4*i+3]=255
    }
    c.putImageData(field,0,0)
    ctx.globalAlpha=n===8?1:.36
    ctx.drawImage(layer,0,0,512,512)
  }
  const map=new T.CanvasTexture(tile)
  map.wrapS=map.wrapT=T.RepeatWrapping
  const stone=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.13,vertexColors:true,roughness:.84})
  const positions=[],colors=[],uv=[]
  const rad=Math.PI/180
  // Carve the arcade in unrolled stone, then bend each course around the void.
  const basalt=0x59616a, shell=0xb6ad97, copper=0xae6238
  const outline=points=>new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  function carve(shape,depth,shade,transform,bevel=.035){
    const g=new T.ExtrudeGeometry(shape,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:6})
    const p=g.attributes.position
    const tone=new T.Color(shade).multiplyScalar(.78+.38*rand())
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      const pt=transform(x,y,z)
      positions.push(pt.x,pt.y,pt.z)
      colors.push(...tone.toArray())
      uv.push((pt.x+.41*pt.z)*.32,(pt.y-.62*pt.z)*.32)
    }
    g.dispose()
  }
  function vault(width,height,span){
    const s=outline([[-width,0],[width,0],[width,height],[-width,height]])
    const hole=new T.Path()
    hole.moveTo(-span,.19)
    hole.lineTo(-span,height*.56)
    hole.quadraticCurveTo(-span,height*.79,0,height-.16)
    hole.quadraticCurveTo(span,height*.79,span,height*.56)
    hole.lineTo(span,.19)
    hole.closePath()
    s.holes.push(hole)
    return s
  }
  for(const [start,end] of [[12,104],[112,198],[212,288],[296,322]]){
    const n=Math.round((end-start)/8),pitch=(end-start)*rad/n
    for(let i=0;i<n;i++){
      const a=start*rad+(i+.5)*pitch, half=pitch*4.14
      const bend=(r,z)=>(x,y,h)=>V((r+y)*Math.cos(a+x/8.4),(r+y)*Math.sin(a+x/8.4),z+h)
      const cap=1.9+.18*Math.cos(a*6)
      carve(vault(half-.04,cap,.34),1.48,basalt,bend(7.22,-.74))
      carve(vault(half-.065,cap,.405),.11,shell,bend(7.22,.78),.019)
      for(const [r,h,z,c] of [[6.72,.38,.98,basalt],[7.13,.065,1.04,copper],[9.32,.44,1.16,basalt],[9.85,.12,.94,shell]]){
        const fracture=i===0||i===n-1
        const l=half-.025
        carve(outline([[-l,0],[l,0],[l,h*.61],[l*(fracture?.27:.93),h],[0,h*(fracture?.4:1)],[-l,h]]),2*z,c,bend(r,-z),.014)
      }
      if(i%3===0){
        carve(outline([[-.23,0],[.23,0],[.12,2.55],[.35,3.42],[0,3.84],[-.35,3.42],[-.12,2.55]]),2.58,basalt,bend(6.52,-1.29))
      }
    }
  }
  for(const [a,h] of [[48,3.4],[166,2.2],[264,1.6]]){
    for(let i=-1;i<=1;i++){
      const angle=(a+i*4)*rad
      const H=3.8+h/(1+Math.abs(i))
      carve(outline([[-.47,0],[.47,0],[.26,2.6],[.44,3.6],[.16,H],[0,H+.28],[-.16,H],[-.44,3.6],[-.26,2.6]]),3.2,i?basalt:shell,(x,y,z)=>V((6+y)*Math.cos(angle)-x*Math.sin(angle),(6+y)*Math.sin(angle)+x*Math.cos(angle),z-1.6))
    }
  }
  const fragments=[[12,3,4],[15,-2,1],[17,4,-3],[20,-4,3],[23,1,-2]]
  const profiles=[
    [[-2,-1],[2,-1],[1.6,-.42],[1,-.42],[.66,.95],[-.86,.68],[-1.3,0],[-2,0]],
    [[-1.9,-.8],[1.6,-.8],[1.6,-.3],[.84,-.3],[.84,.3],[.14,.3],[.14,1.35],[-.6,1.35],[-.6,.64],[-1.9,.64]],
    [],
    [[-1.6,-1.3],[.9,-1.3],[.12,-.53],[1.8,-.19],[.54,.16],[1.26,1.25],[-.35,.72],[-1.1,1.63],[-.73,.38],[-1.55,.04]],
    [[-.86,-.72],[.36,-.46],[.83,.14],[.25,1.1],[-.06,.36],[-.57,.54]]]
  fragments.forEach((point,i)=>{
    const rotation=new T.Euler(.14*i-.22,.55-.22*i,[.12,-.28,.24,-.44,.67][i])
    const layer=(offset)=>(x,y,z)=>V(x,y-(i===2?1.52:0),z+offset).applyEuler(rotation).add(V(...point))
    const shape=i===2?vault(1.17,3.04,.74):outline(profiles[i])
    carve(shape,1.05,basalt,layer(-.72))
    carve(shape,.09,copper,layer(.37),.01)
    carve(shape,.24,shell,layer(.51))
    // Recessed metal seams and a weathered stone cornice.
    if(i===2){
      for(const x of [-1.04,.92]){
        carve(outline([[x,.06],[x+.11,.06],[x+.11,2.24],[x,2.46]]),.1,basalt,layer(.79),.018)
      }
      carve(outline([[-1.23,0],[1.23,0],[1.18,.14],[-1.18,.14]]),.24,copper,layer(.62),.018)
    }else{
      const scale=[.82,.81,1,.74,.64][i]
      carve(shape,.07,basalt,(x,y,z)=>layer(.8)(x*scale,y*scale,z),.018)
      carve(shape,.046,shell,(x,y,z)=>layer(.9)(x*scale*.89,y*scale*.89,z),.014)
    }
    if(i===3)for(let k=0;k<3;k++)carve(outline([[0,0],[1.8,0],[1.62,.08],[0,.08]]),.1,copper,(x,y,z)=>layer(.34)(x,y+.31*k,z))
  })
  const geometry=new T.BufferGeometry()
  for(const [key,data,stride] of [['position',positions,3],['color',colors,3],['uv',uv,2]])
    geometry.setAttribute(key,new T.Float32BufferAttribute(data,stride))
  geometry.computeVertexNormals()
  scene.add(new T.Mesh(geometry,stone))

  const crust=map.clone()
  crust.repeat.set(9,5)
  const sphere=new T.SphereGeometry(46,192,108)
  const xyz=sphere.attributes.position
  for(let i=0;i<xyz.count;i++){
    const n=V().fromBufferAttribute(xyz,i).normalize()
    let elevation=0
    for(let j=1;j<=16;j*=2){
      const u=n.x*9*j+Math.sin(n.y*13*j)
      elevation+=Math.abs(Math.sin(u)*Math.cos(n.y*12*j+n.z*16*j))*.56/j
    }
    n.multiplyScalar(46+elevation)
    xyz.setXYZ(i,n.x,n.y,n.z)
  }
  sphere.computeVertexNormals()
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
  const veil=new T.Mesh(new T.SphereGeometry(47,96,64),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying float edge;void main(){vec4 p=modelViewMatrix*vec4(position,1.);edge=1.-max(dot(normalMatrix*normal,normalize(-p.xyz)),0.);gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying float edge;void main(){gl_FragColor=vec4(1.,.79,.56,.96*pow(edge,6.));}'
  }))
  veil.position.copy(planet.position)
  veil.scale.setScalar(1.001)
  scene.add(veil)
  const sun=new T.DirectionalLight(0xffe3bb,5)
  sun.position.set(-.36,-58,-48)
  scene.add(sun,new T.HemisphereLight(0xdfeaff,0x78584a,2.1))

  const path=[[56,34,145],[-13,21,73],[19,8,34],[11,5,8],[28,11,36],
    [16,5,11],[12,1,9],[18,4,5],[24,-6,10],[21,2,3],[0,40,33],[-32,16,110]]
  const targets=[[0,-12,0],[0,-6,0],[0,0,0],[7.7,3.3,.4],[9,0,0],...fragments,[0,0,0],[0,-11,0]]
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
    camera.fov=wide?Math.max(40,57*h/w):Math.min(78,Math.max(49,54*h/w))
    const reverse=Math.max(0,1-Math.abs(3-step))
    camera.setViewOffset(w,h,wide?w*(-.23+.52*reverse):0,wide?0:-h*.035,w,h)
    camera.updateProjectionMatrix()
    const eclipse=Math.max(0,1-Math.abs(step-10))
    scene.children.find(o=>o.isHemisphereLight).intensity=2.1-1.42*eclipse
    sun.intensity=4
    const start=performance.now()
    renderer.render(scene,camera)
    if(!canvas.dataset.calls){
      canvas.dataset.triangles=renderer.info.render.triangles
      canvas.dataset.calls=renderer.info.render.calls
    }
    canvas.dataset.submitMs=(performance.now()-start).toFixed(2)
  }
}