// The room of the 404 page in 3D. The screen is its front window: a point on the glass stays in its pixel, and what is
// behind moves with the point of view, so the edges of the screen look like walls. 1 unit = 100 px.
import { AdditiveBlending, AmbientLight, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, Color, DirectionalLight, Group, Mesh, MeshBasicMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Points, PointsMaterial, Scene, ShaderMaterial, ShadowMaterial, Vector2, Vector4, WebGLRenderer } from 'three';

export const DEPTH = 2.6, REST = -.34;
const SPARKS = 160, HITS = 6;

export function createStage(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = .95; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(), camera = new PerspectiveCamera(), content = new Group(); scene.add(content); scene.background = new Color('#07111F');

  // What the things reflect: soft white panels and the blues of the brand.
  const studio = new Scene(); studio.background = new Color('#0a1a36');
  ([['#ffffff', 9, 4, .1, 4, 0, 6, 3], ['#ffffff', 5, 1.2, 5, .1, -6, 1, 3], ['#00BDE8', 6, .1, 6, 6, 7, -1, 1], ['#2563EB', 5, 8, .1, 5, 0, -6, 1], ['#dfeaff', 1.4, 5, 5, .1, 0, 1, 8]] as const).forEach(([color, power, w, h, d, x, y, z]) => {
    const panel = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) })); panel.position.set(x, y, z); studio.add(panel);
  });
  const pmrem = new PMREMGenerator(renderer); scene.environment = pmrem.fromScene(studio, .035).texture; scene.environmentIntensity = .5; pmrem.dispose();

  const sun = new DirectionalLight('#ffffff', 2.1); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 6; sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  scene.add(sun, sun.target, new AmbientLight('#5f8cff', .3));

  // The walls: a grid that lights up where something hits.
  const hits = Array.from({ length: HITS }, () => new Vector4(0, 0, 0, 9)); let nextHit = 0;
  const walls = new Mesh(new BoxGeometry(1, 1, 1), new ShaderMaterial({
    side: BackSide, uniforms: { cell: { value: new Vector2(1, 1) }, room: { value: new Vector2(1, 1) }, hits: { value: hits } },
    vertexShader: 'varying vec3 p;varying vec3 n;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=normal;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec3 p;varying vec3 n;uniform vec2 cell;uniform vec2 room;uniform vec4 hits[${HITS}];
      float line(float v,float size){float x=v/size,w=fwidth(x)*1.1;float d=abs(fract(x-.5)-.5);return (1.-smoothstep(w*.5,w*1.6,d))*min(1.,.22/max(w,.0001)*.22);}
      void main(){vec3 a=abs(n);float z=p.z+${DEPTH.toFixed(2)};vec2 q=p.xy+room*.5;
        float g=a.z>.5?max(line(q.x,cell.x),line(q.y,cell.y)):a.x>.5?max(line(z,${(DEPTH / 3).toFixed(4)}),line(q.y,cell.y)):max(line(q.x,cell.x),line(z,${(DEPTH / 3).toFixed(4)}));
        float deep=clamp(-p.z/${DEPTH.toFixed(2)},0.,1.);
        float middle=1.-smoothstep(.1,.95,length(p.xy/room)*1.35);
        vec3 col=mix(vec3(.0022,.0058,.0148),vec3(.0022,.0085,.027),deep)+vec3(.0015,.0085,.034)*middle*deep;
        if(a.y>.5)col+=n.y<0.?vec3(.0008,.004,.012)*(1.-deep*.5):vec3(0.);
        col+=vec3(.006,.034,.085)*g*(.3+.6*deep);
        for(int i=0;i<${HITS};i++){float t=hits[i].w;if(t<1.4){float d=distance(p,hits[i].xyz),r=t*4.2;float ring=exp(-pow((d-r)*2.2,2.))*(1.-t/1.4),core=exp(-d*2.6)*exp(-t*5.);col+=vec3(0.,.74,.91)*(ring*(g*.8+.018)+core*(.12+g*.9));}}
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  }));
  const shade = new Mesh(new PlaneGeometry(1, 1), new ShadowMaterial({ opacity: .5, color: '#000611' })); shade.position.z = -DEPTH + .01; shade.receiveShadow = true; scene.add(walls, shade);

  const place = new Float32Array(SPARKS * 3), tint = new Float32Array(SPARKS * 3), sparks = Array.from({ length: SPARKS }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0 })); let nextSpark = 0;
  const cloud = new BufferGeometry(); cloud.setAttribute('position', new BufferAttribute(place, 3)); cloud.setAttribute('color', new BufferAttribute(tint, 3));
  const points = new Points(cloud, new PointsMaterial({ size: .055, vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false })); points.frustumCulled = false; scene.add(points);

  let W = 1, H = 1, D = 1, quality = 1;
  const size = (w: number, h: number) => {
    W = w / 100; H = h / 100; D = Math.max(W, H, 6) * 1.15;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * quality); renderer.setSize(w, h, false);
    walls.scale.set(W, H, DEPTH); walls.position.z = -DEPTH / 2; shade.scale.set(W * 1.02, H * 1.02, 1);
    const u = (walls.material as ShaderMaterial).uniforms; u.room.value.set(W, H); u.cell.value.set(W / Math.max(3, Math.round(W / .95)), H / Math.max(3, Math.round(H / .95)));
    sun.position.set(-W * .22 - 1, H * .3 + 1.6, 7); sun.target.position.set(0, 0, -DEPTH); const s = sun.shadow.camera, r = Math.hypot(W, H) / 2 + 1; s.left = -r; s.right = r; s.top = r; s.bottom = -r; s.near = 1; s.far = 14; s.updateProjectionMatrix();
  };
  return {
    content, size,
    /** Fewer pixels on phones that cannot keep up. */
    lighter() { if (quality < .55) return false; quality *= .78; size(W * 100, H * 100); return true; },
    hit(x: number, y: number) { hits[nextHit].set(x, y, REST, 0); nextHit = (nextHit + 1) % HITS; },
    spark(x: number, y: number, power: number) {
      for (let i = 0, n = Math.min(14, 3 + power * 12); i < n; i++) { const s = sparks[nextSpark], a = Math.random() * 6.3, v = (.6 + Math.random() * 2.6) * (.5 + power); nextSpark = (nextSpark + 1) % SPARKS; Object.assign(s, { x, y, z: REST + .2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: Math.random() * 1.4, life: .5 + Math.random() * .5 }); }
    },
    draw(dt: number, eyeX: number, eyeY: number) {
      for (const h of hits) h.w += dt;
      sparks.forEach((s, i) => { s.life = Math.max(0, s.life - dt); const k = Math.exp(-dt * 2.4); s.vx *= k; s.vy *= k; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; const f = Math.min(1, s.life * 2.2) ** 2; place.set([s.x, s.y, s.life ? s.z : 99], i * 3); tint.set([.25 * f, .85 * f, f], i * 3); });
      cloud.attributes.position.needsUpdate = true; cloud.attributes.color.needsUpdate = true;
      const near = .5, k = near / D, x = eyeX * W * .16, y = eyeY * H * .1; camera.position.set(x, y, D);
      camera.projectionMatrix.makePerspective((-W / 2 - x) * k, (W / 2 - x) * k, (H / 2 - y) * k, (-H / 2 - y) * k, near, D + DEPTH + 2, camera.coordinateSystem); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      renderer.render(scene, camera);
    },
  };
}
