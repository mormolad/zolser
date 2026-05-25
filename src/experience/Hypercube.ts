import * as THREE from 'three';
import type { Project } from '../shared/types';
import { createEdgeMaterial, createInnerWireMaterial } from './NeonMaterials';
import { ProjectFaceManager } from './ProjectFace';

export class Hypercube {
  readonly group = new THREE.Group();
  readonly faceManager: ProjectFaceManager;
  private tesseractLines: THREE.LineSegments | null = null;
  private innerWire: THREE.LineSegments | null = null;
  private progress = 0;
  private time = 0;

  constructor(size: number, textureSize: number) {
    this.faceManager = new ProjectFaceManager(size, textureSize);
    this.group.add(this.faceManager.group);

    this.createInnerWireframe(size);
    this.createTesseractEdges(size);
  }

  private createInnerWireframe(outerSize: number): void {
    const innerSize = outerSize * 0.5;
    const geometry = new THREE.BoxGeometry(innerSize, innerSize, innerSize);
    const edges = new THREE.EdgesGeometry(geometry);
    this.innerWire = new THREE.LineSegments(edges, createInnerWireMaterial());
    this.group.add(this.innerWire);
    geometry.dispose();
  }

  private createTesseractEdges(size: number): void {
    const half = size / 2;
    const innerHalf = half * 0.5;
    const outerVerts = this.getCubeVertices(half);
    const innerVerts = this.getCubeVertices(innerHalf);
    const positions: number[] = [];

    for (let i = 0; i < 8; i++) {
      positions.push(outerVerts[i].x, outerVerts[i].y, outerVerts[i].z);
      positions.push(innerVerts[i].x, innerVerts[i].y, innerVerts[i].z);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    this.tesseractLines = new THREE.LineSegments(geometry, createEdgeMaterial());
    this.group.add(this.tesseractLines);
  }

  private getCubeVertices(half: number): THREE.Vector3[] {
    return [
      new THREE.Vector3(-half, -half, -half),
      new THREE.Vector3(half, -half, -half),
      new THREE.Vector3(half, half, -half),
      new THREE.Vector3(-half, half, -half),
      new THREE.Vector3(-half, -half, half),
      new THREE.Vector3(half, -half, half),
      new THREE.Vector3(half, half, half),
      new THREE.Vector3(-half, half, half),
    ];
  }

  setProgress(progress: number): void {
    this.progress = progress;
  }

  update(projects: Project[], projectIndex: number, camera: THREE.Camera, delta: number): void {
    this.time += delta;

    const baseRotX = this.time * 0.12 + this.progress * 0.5;
    const baseRotY = this.time * 0.18 + this.progress * 0.8;
    const wobbleX = Math.sin(this.progress * Math.PI * 2) * 0.08;
    const wobbleY = Math.cos(this.progress * Math.PI * 1.5) * 0.08;

    this.group.rotation.x = baseRotX + wobbleX;
    this.group.rotation.y = baseRotY + wobbleY;

    const frontFaceIndex = this.faceManager.getFrontFaceIndex(camera);
    this.faceManager.updateAssignments(projects, projectIndex, frontFaceIndex, camera);
    this.faceManager.tick(delta);
  }
}
