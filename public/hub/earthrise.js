// One ray per pixel. Project the day and night maps onto a sphere, with
// the camera, sun, and lunar foreground driven by document scroll.
(() => {
  const scene = document.querySelector('.earthrise');
  if (!scene || scene.dataset.ready) return;
  const root = scene.closest('.hub-home');
  const canvas = scene.querySelector('canvas');
  const poster = scene.querySelector('.earth-poster');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const vertex = `
    attribute vec2 xy;
    void main() { gl_Position = vec4(xy, 0., 1.); }
  `;
  const fragment = `
    precision highp float;
    uniform sampler2D dayMap, nightMap, moonMap;
    uniform vec2 screen;
    uniform vec3 globe; // x, y from the top left, radius (CSS pixels)
    uniform float scale, progress, arrival, departure, shade;
    const float PI = 3.14159265;

    float hash(vec2 p) {
      vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
      q += dot(q, q.yzx + 33.33);
      return fract((q.x + q.y) * q.z);
    }

    float stars(vec2 p, float size) {
      vec2 cell = floor(p / size);
      float seed = hash(cell);
      vec2 d = (fract(p / size) - .18 - .64 * vec2(hash(cell+2.),hash(cell+5.))) * size;
      float r = dot(d,d);
      return seed*seed*seed * (.91 * exp(-r * 1.85) + .08 * exp(-r * .09));
    }

    vec3 earth(vec2 p, vec3 sun) {
      vec3 n = vec3(p, sqrt(max(0., 1.-dot(p,p))));
      // At the end of the flight NYC lies on the central meridian.
      float tilt = mix(.24, .49, progress);
      float target = radians(40.7128) - asin(clamp((globe.y - screen.y*.49)/globe.z,-1.,1.));
      tilt = mix(tilt, target, arrival);
      float lng = radians(mix(4., -74.006, min(1.,progress*1.14)));
      float lat = asin(clamp(n.y*cos(tilt) + n.z*sin(tilt), -1., 1.));
      float lon = lng + atan(n.x, n.z*cos(tilt) - n.y*sin(tilt));
      vec2 uv = vec2(fract(.5+lon/(2.*PI)), .5-lat/PI);
      vec3 day = texture2D(dayMap, uv).rgb;
      // The NASA/NOAA composite has latitude padding and a horizontally cropped map.
      vec3 city = texture2D(nightMap, vec2(.5+(uv.x-.5)*2134./1880., (159.+1067.*uv.y)/1410.)).rgb;
      float light = dot(n,sun);
      float noon = smoothstep(-.11,.22,light);
      float coast = smoothstep(.05,.24,day.b-day.r);
      float clouds = smoothstep(.36,.94,min(day.r,day.b));
      float spec = pow(max(0., dot(n,normalize(sun+vec3(0.,0.,1.)))),52.);
      vec3 water = vec3(.013,.13,.32) * coast;
      vec3 surface = day * vec3(.83,.92,.99) + water;
      surface += vec3(.35,.50,.55)*spec*coast;
      vec3 dark = vec3(.006,.017,.043) + day * vec3(.018,.052,.115);
      float lights = max(0., city.r-.083);
      float detail = hash(floor(uv * vec2(19500.,9750.)));
      float lamps = pow(lights,.78) * mix(1.,.32+detail*1.32,arrival);
      dark += vec3(1.,.57,.22) * lamps * 1.48 + vec3(.34,.43,.41)*lamps*lamps;
      vec3 color = mix(dark, surface*(.34+.76*sqrt(max(light,0.))), noon);
      color += clouds*vec3(.065,.087,.125)*smoothstep(-.48,.2,light);
      float limb = pow(1.-n.z,3.);
      float facing = .16 + .84*smoothstep(-.2,.6,light);
      color += facing * (vec3(.07,.39,1.)*limb + vec3(.59,.80,1.)*limb*limb);
      return color;
    }

    void main() {
      vec2 pos = vec2(gl_FragCoord.x/scale, screen.y-gl_FragCoord.y/scale);
      vec2 uv = pos/screen;
      vec2 p = (pos-globe.xy)*vec2(1.,-1.)/globe.z;
      float dist = length(p);
      float edge = (dist-1.)*globe.z;
      float zoom = progress*1.05 + arrival*.75;
      vec3 sun = normalize(vec3(-.80+.6*arrival,.58,.51-zoom*1.08));
      vec3 color;
      if (edge > -.8) {
        vec2 sky = (pos-screen*.5)/(1.+.15*progress);
        vec2 drift = vec2(progress*26.,progress*145.);
        float dust = stars(sky+drift,22.) + .30*stars(1.4*sky+drift*1.7,14.);
        float depth = exp(-2.3*dot(uv-vec2(.78,.48),uv-vec2(.78,.48)));
        color = vec3(.004,.009,.023) + vec3(.01,.031,.068)*depth;
        color += dust * vec3(.68,.80,.98)*(.38+.56*depth);
        float glow = max(0.,edge)/min(560.,globe.z);
        float phase = smoothstep(-.34,.82,dot(normalize(p),normalize(sun.xy)));
        color += (.11+.89*phase)*(vec3(.026,.17,.56)*exp(-glow*24.)
          +vec3(.36,.69,1.)*exp(-glow*114.)+vec3(.024,.07,.15)*exp(-glow*5.));
      }
      if (edge < .8) {
        vec3 body = earth(p,sun);
        if (edge <= -.8) color = body;
        else color = mix(body,color,smoothstep(-.8,.8,edge));
      }

      // One fine orbital track. Its far side disappears behind the planet.
      if (progress < .38) {
        vec2 a = mat2(.911,-.412,.412,.911)*p;
        vec2 b = a/vec2(1.57,.345);
        float line = abs(length(b)-1.)*globe.z / max(.6,length(b/vec2(1.57,.345)));
        float visible = a.y < 0. ? .77 : smoothstep(.995,1.005,dist)*.5;
        color += vec3(.40,.69,1.)*visible*.79*exp(-line*1.72)*(1.-smoothstep(.12,.38,progress));
        float t = 3.77+progress*4.5;
        float dotD = length(a-vec2(1.57*cos(t),.345*sin(t)))*globe.z;
        color += vec3(.68,.90,1.)*(1.-smoothstep(.10,.38,progress))*
          (1.-smoothstep(1.4,2.65,dotD)+.65*exp(-dotD*.16));
      }

      // Dawn breaks over the limb during the final approach.
      if (arrival > 0.) {
        vec2 s = vec2(-.17, .98544);
        vec2 offset = (p-s)*globe.z/screen.y;
        float flare = length(offset);
        float ray = abs(offset.y-.17*offset.x);
        color += arrival*arrival*(vec3(1.,.51,.23)*exp(-flare*13.) +
          vec3(1.,.88,.72)*(exp(-flare*64.)*1.55+.68*exp(-ray*330.-flare*5.)));
      }

      // The Moon leaves the frame well before Earth fills it.
      if (departure < 1.) {
        float width = max(screen.x, screen.y*1.36)*(1.+.24*departure);
        vec2 m = vec2(.5+(pos.x-.5*screen.x)/width,
          .29+(pos.y-screen.y*(.78+.40*departure))/(width*.5625));
        if (m.y>0. && m.y<1.) {
          float rock = texture2D(moonMap,m).r;
          float strength = (.21+.57*smoothstep(.08,.98,uv.x))*(1.-smoothstep(.78,1.07,uv.y));
          vec3 ground = vec3(.69,.79,.95)*rock*strength;
          color = mix(color, ground, smoothstep(.015,.1,rock)+
            (1.-smoothstep(.015,.1,rock))*smoothstep(.31,.44,m.y));
        }
      }
      color *= 1.-shade;
      color += (hash(gl_FragCoord.xy)-.5)*.009;
      gl_FragColor = vec4(color,1.);
    }
  `;

  const smooth = x => {
    const t = Math.min(1, Math.max(0, x));
    return t*t*(3-2*t);
  };
  const mix = (a,b,t) => a+(b-a)*t;
  let gl, program, frame;
  const uniforms = {};
  function render() {
    frame = 0;
    if (!program || reduced.matches || !scene.isConnected) return;
    const w = scene.clientWidth, h = scene.clientHeight;
    if (!w || !h) return;
    const scale = Math.min(devicePixelRatio || 1, 1.75, Math.sqrt(2400000/(w*h)));
    const width = Math.round(w*scale), height = Math.round(h*scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0,0,width,height);
    }
    const y = Math.max(0,scrollY);
    const end = Math.max(1,root.offsetHeight-innerHeight);
    const progress = Math.min(1,y/end);
    const departure = smooth(y/(h*.73));
    const arrival = smooth(1-(end-y)/(h*1.22));
    const initial = { x: poster.offsetLeft, y: poster.offsetTop };
    const mid = smooth(progress/.65);
    const startRadius = poster.offsetWidth/2;
    const orbit = startRadius + (Math.min(w*.48,h*.61)-startRadius)*progress;
    const radius = mix(orbit,Math.max(.89*w,.7*h),arrival);
    const x = mix(mix(initial.x,.87*w,mid), w*.5,arrival);
    const cy = mix(mix(initial.y,h*.52,departure),h*.255+radius,arrival);
    const shade = (w<=760 ? .53 : .25)*smooth(y/(h*.5))*(1.-arrival);
    gl.uniform2f(uniforms.screen,w,h);
    gl.uniform3f(uniforms.globe,x,cy,radius);
    for (const [name,value] of Object.entries({ scale, progress, arrival, departure, shade })) {
      gl.uniform1f(uniforms[name],value);
    }
    gl.drawArrays(gl.TRIANGLES,0,3);
    scene.classList.add('in-flight');
    root.classList.toggle('landed', end-y < h*.09);
  }
  function request() {
    if (!frame && !reduced.matches) frame = requestAnimationFrame(render);
  }
  function shader(type, source) {
    const handle = gl.createShader(type);
    gl.shaderSource(handle,source);
    gl.compileShader(handle);
    gl.attachShader(program,handle);
    gl.deleteShader(handle);
  }
  async function start() {
    if (reduced.matches || !scene.isConnected) return;
    gl = canvas.getContext('webgl',{ alpha:false, antialias:false, depth:false, powerPreference:'low-power' });
    if (!gl) return;
    const maps = await Promise.all(['day','night','moon'].map(async name => {
      const img = new Image();
      img.src = '/hub/'+name+'.webp';
      await img.decode();
      return img;
    }));
    if (gl.isContextLost() || reduced.matches) return;
    program = gl.createProgram();
    shader(gl.VERTEX_SHADER,vertex);
    shader(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
      program = null;
      return;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const xy = gl.getAttribLocation(program,'xy');
    gl.enableVertexAttribArray(xy);
    gl.vertexAttribPointer(xy,2,gl.FLOAT,false,0,0);
    maps.forEach((img,i) => {
      gl.activeTexture(gl.TEXTURE0+i);
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
      gl.uniform1i(gl.getUniformLocation(program,['dayMap','nightMap','moonMap'][i]),i);
    });
    for (const name of ['screen','globe','progress','arrival','departure','shade','scale']) {
      uniforms[name] = gl.getUniformLocation(program,name);
    }
    request();
  }
  function fallback() {
    scene.classList.remove('in-flight');
    root.classList.remove('landed');
  }
  function sync() {
    if (reduced.matches) fallback();
    else if (program) request();
    else start().catch(fallback);
  }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    program = null;
    fallback();
  });
  canvas.addEventListener('webglcontextrestored',sync);
  scene.dataset.ready = 'true';
  addEventListener('scroll',request,{passive:true});
  addEventListener('resize',request);
  addEventListener('pageshow',request);
  reduced.addEventListener('change',sync);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(request);
    observer.observe(root);
    observer.observe(scene);
  }
  sync();
})();
