import { ShaderChunk } from 'three';

// Sombra que fica mais macia conforme a peça se afasta do fundo. O Three.js só tem borda fixa,
// então este trecho troca a conta do modo básico: primeiro acha a que distância está quem faz a
// sombra, depois espalha a borda nessa proporção.
// Depende do código interno do Three.js. Ao atualizar a versão, conferir se as sombras continuam macias.
const softShadow = /* glsl */ `
  vec2 texel = 1.0 / shadowMapSize;
  float turn = 6.2831853 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
  float blockers = 0.0;
  float blockerDepth = 0.0;

  for ( int i = 0; i < 10; i ++ ) {
    float angle = float( i ) * 2.3999632 + turn;
    vec2 offset = vec2( cos( angle ), sin( angle ) ) * sqrt( ( float( i ) + 0.5 ) / 10.0 ) * 26.0;
    float depth = texture2D( shadowMap, shadowCoord.xy + offset * texel ).r;
    if ( depth < shadowCoord.z ) { blockers += 1.0; blockerDepth += depth; }
  }

  if ( blockers > 0.5 ) {
    float softness = clamp( ( shadowCoord.z - blockerDepth / blockers ) * shadowRadius, 1.3, 24.0 );
    shadow = 0.0;
    for ( int i = 0; i < 28; i ++ ) {
      float angle = float( i ) * 2.3999632 + turn;
      vec2 offset = vec2( cos( angle ), sin( angle ) ) * sqrt( ( float( i ) + 0.5 ) / 28.0 ) * softness;
      shadow += step( shadowCoord.z, texture2D( shadowMap, shadowCoord.xy + offset * texel ).r );
    }
    shadow /= 28.0;
  }
`;

ShaderChunk.shadowmap_pars_fragment = ShaderChunk.shadowmap_pars_fragment.replace(
  /float depth = texture2D\( shadowMap, shadowCoord\.xy \)\.r;[\s\S]*?#endif/,
  softShadow,
);
