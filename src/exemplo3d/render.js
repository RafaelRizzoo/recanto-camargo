// Imagem final: suaviza bordas, escurece cantos e contatos (oclusão) e aplica a cor.
import * as THREE from "three";

const quad = (frag, uniforms, extra = {}) => new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }", fragmentShader: frag, ...extra });
const PROF = "uniform sampler2D tP; uniform mat4 pi; varying vec2 vUv; vec3 pos(vec2 q){ vec4 c = pi * vec4(vec3(q, texture2D(tP, q).r) * 2.0 - 1.0, 1.0); return c.xyz / c.w; }";

export function criarImagem(R, cena, camera, celular) {
  const alvo = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); alvo.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const op = { type: THREE.UnsignedByteType, depthBuffer: false }, ao = new THREE.WebGLRenderTarget(4, 4, op), ao2 = new THREE.WebGLRenderTarget(4, 4, op);
  const u = { tP: { value: alvo.depthTexture }, pi: { value: camera.projectionMatrixInverse }, pj: { value: camera.projectionMatrix }, px: { value: new THREE.Vector2() } };
  const mAO = quad(`${PROF} uniform mat4 pj; uniform vec2 px;
    void main(){
      if (texture2D(tP, vUv).r > 0.99999) { gl_FragColor = vec4(1.0); return; }
      vec3 p = pos(vUv), r = pos(vUv + vec2(px.x, 0.0)) - p, l = p - pos(vUv - vec2(px.x, 0.0)), t = pos(vUv + vec2(0.0, px.y)) - p, b = p - pos(vUv - vec2(0.0, px.y));
      vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b));
      float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2832, s = 0.0, R = min(0.5, -p.z * 0.35), esc = pj[1][1] * R / -p.z * 0.5;
      for (int i = 0; i < AMOSTRAS; i++) {
        float k = (float(i) + 0.6) / float(AMOSTRAS), a = g + float(i) * 2.399963; k *= k;
        vec2 q = vUv + vec2(cos(a) * px.x / px.y, sin(a)) * k * esc; vec3 d = pos(q) - p; float m = length(d) + 1e-5;
        s += max(0.0, dot(n, d / m) - 0.08) * smoothstep(R * 1.25, 0.0, m);
      }
      gl_FragColor = vec4(vec3(clamp(1.0 - 2.1 * s / float(AMOSTRAS), 0.0, 1.0)), 1.0);
    }`, u, { defines: { AMOSTRAS: celular ? 9 : 18 } });
  const mBorra = quad(`${PROF} uniform sampler2D tA; uniform vec2 px; void main(){ float z = pos(vUv).z, s = 0.0, w = 0.0; for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) { vec2 q = vUv + vec2(float(x), float(y)) * px; float k = exp(-abs(pos(q).z - z) * 14.0 / max(0.4, -z * 0.35)); s += texture2D(tA, q).r * k; w += k; } gl_FragColor = vec4(vec3(s / w), 1.0); }`, { ...u, tA: { value: ao.texture } });
  const mFim = quad(`uniform sampler2D tC, tA; uniform float forca, escuro; varying vec2 vUv;
    void main(){
      vec4 c = texture2D(tC, vUv); float a = mix(1.0, texture2D(tA, vUv).r, forca);
      vec3 cor = c.rgb, alb = clamp(cor, 0.0, 0.9); cor *= mix(vec3(a), pow(vec3(a), 1.0 - alb * 0.45), 0.8);
      vec2 d = vUv - 0.5; cor *= 1.0 - dot(d, d) * 0.32; gl_FragColor = vec4(cor * escuro, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160.0;
    }`, { tC: { value: alvo.texture }, tA: { value: ao2.texture }, forca: { value: 1 }, escuro: { value: 1 } });
  const cenaQ = new THREE.Scene(), tela = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), camQ = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); tela.frustumCulled = false; cenaQ.add(tela);
  const passa = (m, t) => { tela.material = m; R.setRenderTarget(t); R.render(cenaQ, camQ); };
  let nivel = 0, W = 1, H = 1;
  const tamanho = (w, h) => {
    W = w; H = h; const pr = Math.min(devicePixelRatio, [celular ? 1.6 : 1.75, 1.15, 0.85][nivel]); R.setPixelRatio(pr); R.setSize(w, h, false);
    const a = Math.round(w * pr), b = Math.round(h * pr); alvo.setSize(a, b); const c = Math.ceil(a / 2), d = Math.ceil(b / 2); ao.setSize(c, d); ao2.setSize(c, d); u.px.value.set(1 / c, 1 / d);
  };
  return {
    tamanho, nivel: () => nivel,
    // prepara todos os materiais em paralelo na placa de vídeo, sem travar a página
    async preparar() {
      R.setRenderTarget(alvo); const cenaPronta = R.compileAsync(cena, camera);
      const fila = [mAO, mBorra].map((m) => { tela.material = m; R.setRenderTarget(ao); return R.compileAsync(cenaQ, camQ); });
      tela.material = mFim; R.setRenderTarget(null); fila.push(R.compileAsync(cenaQ, camQ)); await Promise.all([cenaPronta, ...fila]);
    },
    // aparelho lento: baixa a resolução e depois desliga a oclusão
    piorar() { if (nivel < 2) { nivel++; tamanho(W, H); return true; } return false; },
    desenhar(escuro = 1) {
      R.setRenderTarget(alvo); R.render(cena, camera); const lig = R.shadowMap.enabled; R.shadowMap.enabled = false;
      if (nivel < 2) { passa(mAO, ao); passa(mBorra, ao2); } mFim.uniforms.forca.value = nivel < 2 ? 1 : 0; mFim.uniforms.escuro.value = escuro; passa(mFim, null); R.shadowMap.enabled = lig;
    },
  };
}

// céu de fim de tarde com nuvens, que escurece no encerramento
export function criarCeu() {
  const un = { noite: { value: 0 } };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: un, vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.0); gl_Position.z = gl_Position.w * 0.999999; }",
    fragmentShader: `uniform float noite; varying vec3 d; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
    void main(){ vec3 v = normalize(d); float y = max(v.y, 0.0); vec3 dia = mix(vec3(0.86, 0.8, 0.72), vec3(0.16, 0.38, 0.72), pow(smoothstep(-0.02, 0.6, y), 0.62)); float s = max(dot(v, normalize(vec3(-0.5, 0.42, 0.72))), 0.0); dia += vec3(1.0, 0.72, 0.42) * pow(s, 6.0) * 0.45;
      vec2 q = v.xz / (v.y + 0.22) * 1.5; float c = fb(q + 3.0), f = smoothstep(0.47, 0.74, c) * smoothstep(0.0, 0.12, v.y); float som = fb(q + vec2(0.12, -0.16) + 3.0); dia = mix(dia, mix(vec3(1.05, 0.99, 0.93), vec3(0.62, 0.64, 0.72), smoothstep(0.45, 0.85, som)), f * 0.92);
      vec3 nt = mix(vec3(0.075, 0.085, 0.16), vec3(0.008, 0.014, 0.045), smoothstep(0.0, 0.6, y)); vec2 g = floor(v.xz / (v.y + 0.3) * 190.0); nt += step(0.9975, h(g)) * h(g + 3.0) * 0.7 * smoothstep(0.08, 0.35, v.y); nt = mix(nt, vec3(0.06, 0.065, 0.11), f * 0.5);
      gl_FragColor = vec4(mix(dia, nt, noite), 1.0); }` });
  const c = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), m); c.frustumCulled = false; c.renderOrder = -10; return { malha: c, noite: (k) => { un.noite.value = k; } };
}

// ambiente refletido por pisos, louças e metais: sala clara com janelas e lâmpadas
export function criarReflexo(R) {
  const s = new THREE.Scene(), cx = (w, h, d, x, y, z, c, k = 1) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); b.position.set(x, y, z); s.add(b); };
  cx(8, 0.1, 8, 0, 3, 0, 0xf4f0ea, 0.75); cx(8, 0.1, 8, 0, -1.6, 0, 0xa79c90, 0.42); [-4, 4].forEach((k) => { cx(0.1, 4.6, 8, k, 0.7, 0, 0xe6dfd5, 0.5); cx(8, 4.6, 0.1, 0, 0.7, k, 0xe0dad2, 0.46); });
  cx(1.8, 1.7, 0.1, -1.1, 0.7, 3.9, 0xeaf2ff, 5.5); cx(0.1, 1.5, 1.5, 3.9, 0.8, -0.8, 0xeaf2ff, 3.6); cx(0.1, 2.1, 0.9, -3.9, 0, 1.6, 0x3a241c, 0.5); cx(1.1, 0.1, 1.1, 0.4, 2.9, 0, 0xfff0d8, 9); cx(0.5, 0.1, 0.5, -2.4, 2.9, -2.2, 0xfff0d8, 8); cx(1.7, 0.8, 0.8, 1.6, -1.1, -2.8, 0x574a44, 0.5);
  const p = new THREE.PMREMGenerator(R), t = p.fromScene(s, 0.03).texture; p.dispose(); return t;
}
