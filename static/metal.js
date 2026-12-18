/* Feelven's kinetic studies. Parametric tubular surfaces, swept along three
   closed curves. The environment is made of analytical studio lights. */
function makeObjects(canvas) {
 const gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true,
    powerPreference:'low-power',failIfMajorPerformanceCaveat:true})
 if(!gl)return
 const prog=gl.createProgram()
 function shader(type,source){
  const s=gl.createShader(type)
  gl.shaderSource(s,source)
  gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(prog,s)
  gl.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,`
 precision highp float;
 attribute vec3 position,normal;
 attribute vec4 info;
 uniform vec4 turn;
 uniform vec2 projection;
 varying vec3 vN,vP;
 varying vec4 vI;
 mat2 rotation(float v){float s=sin(v),c=cos(v);return mat2(c,s,-s,c);}
 vec3 spin(vec3 p){
  p.xy=rotation(turn.z)*p.xy;
  p.yz=rotation(turn.x)*p.yz;
  p.zx=rotation(turn.y)*p.zx;
  return p;
 }
 void main(){
  vec3 p=position;
  float delta=turn.w;
  float id=info.y;
  float split=delta*(.34+sin(id*37.)*.3);
  p*=1.+delta*.28;
  p+=normal*split;
  p.z+=delta*sin(id*55.)*.38;
  vP=spin(p);vN=spin(normal);vI=info;
  float depth=1.-vP.z*.21;
  gl_Position=vec4(vP.xy*projection,-vP.z*.56,depth);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec3 vN,vP;
 varying vec4 vI;
 uniform float clock;

 float band(float d,float w,float blur){return 1.-smoothstep(w,w+blur,abs(d));}
 void main(){
  vec3 n=normalize(vN);
  vec3 eye=normalize(vec3(0.,0.,4.76)-vP);
  float e=max(0.,dot(eye,n));
  float rim=pow(1.-e,3.);
  vec3 r=reflect(-eye,n);
  float a=vI.y;
  float phase=clock*.28;
  float angle=sin(a*6.28318+phase)*.1;
  float sky=r.y*.78+r.x*.44+.23*r.z;
  float h=r.y*.8-r.x*.45+r.z*.3+angle;
  float soft=pow(max(0.,dot(r,vec3(-.25,.84,.48))),4.);
  vec3 color=vec3(.027,.031,.045)+vec3(.42,.456,.51)*smoothstep(-.15,.85,sky);
  color+=vec3(.3,.34,.4)*soft;
  color+=vec3(.93,.95,.98)*band(sky-.52,.078,.115);
  color+=vec3(.42,.47,.54)*band(sky-.33,.019,.016);
  color+=vec3(.92,.93,.95)*band(h+.38,.02,.128);
  color+=vec3(.74,.8,.82)*band(h-.86,.05,.083);
  color*=1.-.91*band(sky-.055,.093,.092);
  color+=vec3(.21,.23,.29)*band(r.z-.14,.13,.22);
  color+=vec3(.89,.94,1.)*(band(h-.34,.004,.014)+band(sky+.54,.006,.02));
  color*=.67+.33*smoothstep(-.73,.65,r.x);
  float b=band(h+.785,.15,.23)+.71*band(sky+.23,.07,.095);
  vec3 blue=vec3(.037,.21,.92);
  color=mix(color,blue*(.34+b*.86),min(1.,b)*.94);
  color+=vec3(.26,.64,1.)*band(h+.69,.022,.069);
  color+=blue*rim*.83;
  color+=vec3(.82,.92,1.)*smoothstep(.77,1.,rim);
  float v=vI.x;
  float g=.5+.5*cos(v*6.28318);
  float ridge=pow(g,5.);
  color*=.78+vI.w*.24;
  color*=1.-.52*ridge;
  color+=vec3(.55,.72,1.)*pow(.5+.5*cos(6.28318*v-.76),15.)*(.14+soft*.5);
  color*=.94+.06*sin(v*37.6991);
  color*=vI.z;
  color+=vec3(.24,.5,1.)*pow(abs(sin(a*6.2831+phase)),34.)*ridge;
  color=pow(color,vec3(1.35))*1.12;
  color=1.33*color/(.50*color+1.);
  color+=.032*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5);
  color=mix(color,vec3(1.),smoothstep(.84,1.,e)*.025);
  gl_FragColor=vec4(color,1.);
 }`)
 gl.linkProgram(prog)
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error('WebGL link failed')
 gl.useProgram(prog)
 const {sin,cos,hypot,PI}=Math,tau=2*PI
 const add=(a,b,k=1)=>a.map((v,i)=>v+k*b[i])
 const scale=(a,k)=>a.map(v=>v*k)
 const unit=a=>scale(a,1/hypot(...a))
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
 // A folded trefoil, a double wave and a pleated orbit.
 function center(t,k){
  if(k===0)return [.255*(sin(t)+2*sin(2*t)),.255*(cos(t)-2*cos(2*t)),-.34*sin(3*t)]
  if(k===1)return [.68*cos(t),.43*sin(2*t),.438*sin(t)+.18*cos(t*3)]
  return [.603*cos(t),.603*sin(t),.247*sin(4*t)]
 }
 const nu=240,nv=128, stride=nv+1
 function mesh(k){
  const data=new Float32Array((nu+1)*stride*10)
  const centers=Array.from({length:60},(_,i)=>center(i*tau/60,k))
  const width=[.266,.26,.255][k],depth=[.171,.174,.116][k],grooves=[12,16,6][k]
  // Compute one section once instead of allocating vectors for each vertex.
  const section=new Float32Array(stride*6)
  for(let j=0;j<=nv;j++){
   const a=tau*j/nv,v=grooves*j/nv,g=cos(v*tau),r=1-.009*g
   const c=cos(a),d=sin(a)
   const m=1/hypot(c/width,d/depth),slope=-.009*grooves*sin(v*tau)/hypot(width*d,depth*c)
   const nx=c*m/width-width*d*slope,ny=d*m/depth+depth*c*slope
   const mag=1/hypot(nx,ny)
   section.set([width*c*r,depth*d*r,nx*mag,ny*mag,v,.5-.5*g],j*6)
  }
  for(let i=0;i<=nu;i++){
   const t=i*tau/nu,p=center(t,k)
   const tangent=unit(add(center(t+.001,k),center(t-.001,k),-1))
   let x=unit(cross(tangent,[0,0,1])),y=cross(tangent,x)
   const twist=k===0?t+.16*sin(3*t):k===1?t:t*2
   x=add(scale(x,cos(twist)),y,sin(twist))
   y=unit(cross(tangent,x))
   for(let j=0;j<=nv;j++){
    const a=6*j,b=10*(i*stride+j)
    for(let d=0;d<3;d++){
     data[b+d]=p[d]+x[d]*section[a]+y[d]*section[a+1]
     data[b+d+3]=x[d]*section[a+2]+y[d]*section[a+3]
    }
    data[b+6]=section[a+4]
    data[b+7]=i/nu
    data[b+9]=section[a+5]
    if(i%4||j%4)continue
    let ao=1
    for(let q=0;q<60;q++){
     const c=centers[q],dx=c[0]-data[b],dy=c[1]-data[b+1],dz=c[2]-data[b+2]
     const d=dx*dx+dy*dy+dz*dz
     const angle=Math.max(0,dx*data[b+3]+dy*data[b+4]+dz*data[b+5])
     ao-=Math.min(.098,angle*.0042/(d*d+.009))
    }
    data[b+8]=Math.max(.19,ao)
   }
  }
  // Bilinear occlusion on a coarser grid, including the closed seams.
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
   if(i%4===0&&j%4===0)continue
   const m=((i-i%4)*stride+j-j%4)*10+8,fx=i%4/4,fy=j%4/4
   const right=j===nv?0:40,down=i===nu?0:40*stride
   const top=data[m]*(1-fy)+data[m+right]*fy
   const bottom=data[m+down]*(1-fy)+data[m+down+right]*fy
   data[10*(i*stride+j)+8]=top*(1-fx)+bottom*fx
  }
  const b=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,b)
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
  return b
 }
 const indices=new Uint16Array(nu*nv*6)
 let cursor=0
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
  const a=i*stride+j
  indices[cursor++]=a;indices[cursor++]=a+stride;indices[cursor++]=a+1
  indices[cursor++]=a+1;indices[cursor++]=a+stride;indices[cursor++]=a+stride+1
 }
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
 const buffers=[]
 const loc=s=>gl.getUniformLocation(prog,s)
 const turn=loc('turn'),projection=loc('projection'),clock=loc('clock')
 const attrs=['position','normal','info'].map(name=>gl.getAttribLocation(prog,name))
 for(const a of attrs)gl.enableVertexAttribArray(a)
 gl.enable(gl.DEPTH_TEST)
 gl.clearColor(0,0,0,0)
 let prev=-1,viewport=0
 function load(form){if(!buffers[form])buffers[form]=mesh(form)}
 function draw(form,x,y,z,t,zoom=1,burst=0){
  load(form)
  if(prev!==form){
   gl.bindBuffer(gl.ARRAY_BUFFER,buffers[form])
   gl.vertexAttribPointer(attrs[0],3,gl.FLOAT,false,40,0)
   gl.vertexAttribPointer(attrs[1],3,gl.FLOAT,false,40,12)
   gl.vertexAttribPointer(attrs[2],4,gl.FLOAT,false,40,24)
   prev=form
  }
  if(viewport!==canvas.width){viewport=canvas.width;gl.viewport(0,0,viewport,canvas.height)}
  gl.uniform4f(turn,x,y,z,burst)
  gl.uniform2f(projection,zoom,zoom*canvas.width/canvas.height)
  gl.uniform1f(clock,t)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
 }
 return {draw,load}
}
