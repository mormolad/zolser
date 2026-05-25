import * as THREE from 'three';

export function createEdgeMaterial(): THREE.LineBasicMaterial {
  return new THREE.LineBasicMaterial({
    color: 0x00fff0,
    transparent: true,
    opacity: 0.9,
  });
}

export function createFaceMaterial(
  texture: THREE.Texture,
  emissiveIntensity = 1.0,
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    map: texture,
    emissive: new THREE.Color(0x00fff0),
    emissiveMap: texture,
    emissiveIntensity,
    transparent: true,
    opacity: 0.95,
    side: THREE.DoubleSide,
  });
}

export function createInnerWireMaterial(): THREE.LineBasicMaterial {
  return new THREE.LineBasicMaterial({
    color: 0xff00aa,
    transparent: true,
    opacity: 0.7,
  });
}
