(function(){
let scene,renderer,camera,model,orbit={theta:.55,phi:1.18,radius:30,target:null},mode='rotate',faces=[],groups=[];
function matFor(rect,source,outer,part){
 const c=document.createElement('canvas');c.width=rect[2];c.height=rect[3];
 const tex=new THREE.CanvasTexture(c);tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;
 const mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.01,depthWrite:!outer});
 faces.push({c,tex,rect,outer,part});return mat;
}
function cube(name,w,h,d,x,y,z,uv,outer){
 const mats=uv.map(r=>matFor(r,outer?window._skinOver:window._skinBase,outer,name));
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mats);mesh.position.set(x,y,z);return mesh;
}
function init(){
 const host=document.getElementById('threeView');if(!host||!window.THREE)return;
 scene=new THREE.Scene();scene.background=new THREE.Color(0x182338);
 camera=new THREE.PerspectiveCamera(35,1,.1,200);
 renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));host.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xffffff,0x526078,1.25));
 const light=new THREE.DirectionalLight(0xffffff,.9);light.position.set(18,24,28);scene.add(light);
 model=new THREE.Group();scene.add(model);orbit.target=new THREE.Vector3(0,7,0);
 const defs=[
 ['head',8,8,8,0,18,0,[[0,8,8,8],[16,8,8,8],[8,0,8,8],[16,0,8,8],[8,8,8,8],[24,8,8,8]]],
 ['body',8,12,4,0,8,0,[[16,20,4,12],[28,20,4,12],[20,16,8,4],[28,16,8,4],[20,20,8,12],[32,20,8,12]]],
 ['rightArm',4,12,4,-6,8,0,[[40,20,4,12],[48,20,4,12],[44,16,4,4],[48,16,4,4],[44,20,4,12],[52,20,4,12]]],
 ['leftArm',4,12,4,6,8,0,[[32,52,4,12],[40,52,4,12],[36,48,4,4],[40,48,4,4],[36,52,4,12],[44,52,4,12]]],
 ['rightLeg',4,12,4,-2,-4,0,[[0,20,4,12],[8,20,4,12],[4,16,4,4],[8,16,4,4],[4,20,4,12],[12,20,4,12]]],
 ['leftLeg',4,12,4,2,-4,0,[[16,52,4,12],[24,52,4,12],[20,48,4,4],[24,48,4,4],[20,52,4,12],[28,52,4,12]]]
 ];
 defs.forEach(([name,w,h,d,x,y,z,uv])=>{
  const group=new THREE.Group();group.userData.part=name;
  group.add(cube(name,w,h,d,x,y,z,uv,false));
  group.add(cube(name,w+.2,h+.2,d+.2,x,y,z,uv,true));
  model.add(group);groups.push(group);
 });
 const grid=new THREE.GridHelper(36,18,0x40516d,0x28364d);grid.position.y=-10.1;scene.add(grid);
 function resize(){const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 window.addEventListener('resize',resize);resize();
 function updateCam(){const s=Math.sin(orbit.phi);camera.position.set(orbit.target.x+orbit.radius*s*Math.sin(orbit.theta),orbit.target.y+orbit.radius*Math.cos(orbit.phi),orbit.target.z+orbit.radius*s*Math.cos(orbit.theta));camera.lookAt(orbit.target);renderer.render(scene,camera)}
 function pan(dx,dy){const right=new THREE.Vector3(Math.cos(orbit.theta),0,-Math.sin(orbit.theta));const scale=orbit.radius*.003;orbit.target.addScaledVector(right,-dx*scale);orbit.target.y+=dy*scale}
 let points=new Map(),oldDist=0,oldMid=null;const el=renderer.domElement;
 el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===2){const a=[...points.values()];oldDist=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);oldMid=mid()}});
 function mid(){const a=[...points.values()];return{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2}}
 el.addEventListener('pointermove',e=>{if(!points.has(e.pointerId))return;const p=points.get(e.pointerId),dx=e.clientX-p.x,dy=e.clientY-p.y;points.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(points.size>1){const a=[...points.values()],dist=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),m=mid();orbit.radius=Math.max(13,Math.min(75,orbit.radius*(oldDist||dist)/Math.max(1,dist)));if(oldMid)pan(m.x-oldMid.x,m.y-oldMid.y);oldDist=dist;oldMid=m}
 else if(mode==='rotate'){orbit.theta-=dx*.009;orbit.phi=Math.max(.25,Math.min(2.85,orbit.phi+dy*.009))}
 else pan(dx,dy);updateCam()});
 function end(e){points.delete(e.pointerId);if(points.size<2){oldDist=0;oldMid=null}}
 el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
 el.addEventListener('wheel',e=>{e.preventDefault();orbit.radius=Math.max(13,Math.min(75,orbit.radius*(e.deltaY>0?1.12:.89)));updateCam()},{passive:false});
 document.querySelectorAll('[data-camera]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.camera;document.querySelectorAll('[data-camera]').forEach(x=>x.classList.toggle('active',x===b))}));
 const reset=document.getElementById('cameraReset');if(reset)reset.addEventListener('click',()=>{orbit={theta:.55,phi:1.18,radius:30,target:new THREE.Vector3(0,7,0)};updateCam()});
 updateCam();window._skin3dResize=resize;
}
window.MineSkin3D={update:function(base,over,hidden){
 if(!window.THREE)return;if(!scene)init();
 window._skinBase=base;window._skinOver=over;
 faces.forEach(f=>{const src=f.outer?over:base,ctx=f.c.getContext('2d');ctx.clearRect(0,0,f.c.width,f.c.height);ctx.imageSmoothingEnabled=false;ctx.drawImage(src,f.rect[0],f.rect[1],f.rect[2],f.rect[3],0,0,f.c.width,f.c.height);f.tex.needsUpdate=true});
 groups.forEach(g=>{const faded=!!hidden[g.userData.part];g.children.forEach(mesh=>mesh.material.forEach(m=>{m.opacity=faded?.2:1;m.transparent=true}))});renderer.render(scene,camera);
}};
})();