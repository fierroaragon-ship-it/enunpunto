const vertexSource = `
attribute vec2 vertex;
varying vec2 position;
void main() {
  position = vertex;
  gl_Position = vec4(vertex, 0.0, 1.0);
}`;

const fragmentSource = `
precision highp float;
varying vec2 position;
uniform sampler2D land;
uniform vec2 rotation;
uniform float time;
const float PI = 3.14159265;

vec3 location(float longitude, float latitude) {
  float lon = radians(longitude);
  float lat = radians(latitude);
  return vec3(sin(lon) * cos(lat), sin(lat), cos(lon) * cos(lat));
}

float connection(vec3 point, vec3 start, vec3 end, float phase) {
  vec3 axis = normalize(cross(start, end));
  float routeAngle = acos(clamp(dot(start, end), -1.0, 1.0));
  float along = atan(dot(cross(start, point), axis), dot(start, point));
  float width = 1.0 - smoothstep(0.002, 0.012, abs(dot(point, axis)));
  float ends = step(0.0, along) * step(along, routeAngle);
  float pulse = pow(max(0.0, cos(6.28318 * (along / routeAngle - time * 0.31 + phase))), 12.0);
  return width * ends * (0.24 + 0.82 * pulse);
}

float beacon(vec3 surface, vec3 marker, float phase) {
  float distance = length(surface - marker);
  float pulse = fract(time * 0.63 + phase);
  float dotLight = 1.0 - smoothstep(0.010, 0.025, distance);
  float wave = (1.0 - smoothstep(0.005, 0.019, abs(distance - pulse * 0.10))) * (1.0 - pulse);
  return dotLight + wave * 0.50;
}

void main() {
  vec2 xy = position / 0.82;
  float radius = length(xy);
  if (radius > 1.0) {
    float halo = 0.47 * exp(-15.0 * (radius - 1.0))
      * (1.0 - smoothstep(1.08, 1.20, radius));
    gl_FragColor = vec4(vec3(0.52, 0.83, 1.0) * halo, halo);
    return;
  }

  vec3 normal = vec3(xy, sqrt(max(0.0, 1.0 - dot(xy, xy))));
  float cp = cos(rotation.y), sp = sin(rotation.y);
  vec3 tilted = vec3(normal.x, normal.y * cp + normal.z * sp, normal.z * cp - normal.y * sp);
  float cy = cos(rotation.x), sy = sin(rotation.x);
  vec3 point = vec3(tilted.x * cy + tilted.z * sy, tilted.y, tilted.z * cy - tilted.x * sy);
  vec2 uv = vec2(0.5 + atan(point.x, point.z) / (2.0 * PI), 0.5 - asin(clamp(point.y, -1.0, 1.0)) / PI);
  float coast = texture2D(land, uv).a;
  vec2 cell = fract(uv * vec2(220.0, 110.0)) - 0.5;
  float dotted = 1.0 - smoothstep(0.19, 0.31, length(cell));
  vec2 grid = abs(fract(uv * vec2(24.0, 12.0) + 0.5) - 0.5);
  float lines = 1.0 - smoothstep(0.010, 0.032, min(grid.x, grid.y));
  float light = max(0.0, dot(normal, normalize(vec3(-0.58, 0.50, 0.78))));
  vec3 color = mix(vec3(0.025, 0.076, 0.15), vec3(0.10, 0.25, 0.42), light);
  color += vec3(0.035, 0.14, 0.20) * lines;
  color += coast * (vec3(0.03, 0.10, 0.15) + dotted * vec3(0.19, 0.47, 0.54)) * (0.52 + 0.48 * light);

  vec3 a = location(-99.0, 19.0);
  vec3 b = location(-73.0, 41.0);
  vec3 c = location(-2.0, 48.0);
  vec3 d = location(-46.0, -23.0);
  float traffic = connection(point,a,b,0.0) + connection(point,b,c,0.33) + connection(point,a,d,0.66);
  float nodes = beacon(point,a,0.0) + beacon(point,b,0.22) + beacon(point,c,0.53) + beacon(point,d,0.79);
  color += (traffic + nodes) * vec3(0.36, 0.73, 0.83);
  color += pow(radius, 9.0) * vec3(0.09, 0.30, 0.42);
  float alpha = 1.0 - smoothstep(0.993, 1.0, radius) * 0.53;
  gl_FragColor = vec4(color * alpha, alpha);
}`;

function createProgram(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) return null;
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program,gl.LINK_STATUS) ? program : null;
}

export function mountGlobe(container, motion) {
  if (!('IntersectionObserver' in window)) return;
  const canvas = container.querySelector('canvas');
  const fallback = container.querySelector('img');
  let started = false;
  let ready = false;
  let failed = false;
  let visible = false;
  let frame = 0;
  let gl;
  let uniforms;
  let land;
  let angle = -0.80, pitch = 0.36, velocity = 0, time = 0;
  let pointer = null;
  let lastFrame = 0;

  function refresh() {
    const active = ready && !failed && !motion.matches;
    canvas.hidden = !active;
    fallback.hidden = active;
    container.querySelector('[data-globe-active]').hidden = !active;
    container.querySelector('[data-globe-static]').hidden = active;
    if (active && visible && !document.hidden) {
      if (!frame) {
        lastFrame = 0;
        frame = requestAnimationFrame(draw);
      }
    } else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  function draw(now) {
    frame = requestAnimationFrame(draw);
    if (lastFrame && now - lastFrame < 29) return;
    const dt = lastFrame ? Math.min((now-lastFrame)/1000,0.15) : 0;
    lastFrame = now;
    time += dt;
    if (pointer === null) {
      angle = (angle + (0.12 + velocity) * dt) % (Math.PI * 2);
      velocity *= Math.exp(-3.3 * dt);
    }
    const size = Math.min(570, Math.round(canvas.clientWidth * Math.min(devicePixelRatio,1.4)));
    if (size < 1) return;
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = size;
      canvas.height = size;
      gl.viewport(0,0,size,size);
    }
    gl.uniform2f(uniforms.rotation,angle,pitch);
    gl.uniform1f(uniforms.time,time);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  }

  function initialize() {
    started = true;
    gl = canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'low-power'});
    if (!gl) return;
    const program = createProgram(gl);
    if (!program) return;
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const field = gl.getAttribLocation(program,'vertex');
    gl.enableVertexAttribArray(field);
    gl.vertexAttribPointer(field,2,gl.FLOAT,false,0,0);
    uniforms = {
      rotation:gl.getUniformLocation(program,'rotation'),
      time:gl.getUniformLocation(program,'time')
    };
    land = new Image();
    land.onload = () => {
      if (failed) return;
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,land);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      ready = true;
      refresh();
    };
    land.src = '/commercial/globe-land.png';
  }

  function resume() {
    if (visible && !motion.matches && !started) initialize();
    refresh();
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    resume();
  }).observe(container);
  function measureVisibility() {
    const {top,bottom,height} = container.getBoundingClientRect();
    const isVisible = height > 0 && bottom > 0 && top < innerHeight;
    if (isVisible !== visible) {
      visible = isVisible;
      resume();
    }
  }
  addEventListener('scroll',measureVisibility,{passive:true});
  addEventListener('resize',measureVisibility,{passive:true});
  measureVisibility();
  motion.addEventListener('change',resume);
  document.addEventListener('visibilitychange',refresh);
  canvas.addEventListener('webglcontextlost',event => {
    event.preventDefault();
    failed = true;
    refresh();
  });
  canvas.addEventListener('webglcontextrestored',() => {
    failed = false;
    ready = false;
    initialize();
  });
  canvas.addEventListener('pointerdown',event => {
    if (pointer !== null || (event.pointerType === 'mouse' && event.button !== 0)) return;
    pointer = { id:event.pointerId, x:event.clientX, y:event.clientY, at:event.timeStamp };
    velocity = 0;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event => {
    if (pointer?.id !== event.pointerId) return;
    const delta = (pointer.x-event.clientX) * 0.010;
    angle += delta;
    pitch = Math.max(-1.3,Math.min(1.3,pitch + (event.clientY-pointer.y) * 0.009));
    velocity = Math.max(-4,Math.min(4,delta / Math.max((event.timeStamp-pointer.at)/1000,0.014)));
    pointer = { id:event.pointerId, x:event.clientX, y:event.clientY, at:event.timeStamp };
  });
  function release(event) {
    if (pointer?.id !== event.pointerId) return;
    if (event.timeStamp - pointer.at > 110) velocity = 0;
    pointer = null;
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(type,release);
  canvas.addEventListener('keydown',event => {
    const direction = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,1], ArrowDown:[0,-1]}[event.key];
    if (!direction) return;
    event.preventDefault();
    angle += direction[0] * 0.18;
    pitch = Math.max(-1.3,Math.min(1.3,pitch + direction[1]*0.16));
  });
}
