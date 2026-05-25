import * as THREE from 'three';
import type { Project } from '../shared/types';
import { createFaceMaterial } from './NeonMaterials';

const FACE_NAMES = ['posX', 'negX', 'posY', 'negY', 'posZ', 'negZ'] as const;

export type FaceName = (typeof FACE_NAMES)[number];

export interface FaceSlot {
  name: FaceName;
  mesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
  projectId: string | null; // cache key: id + active flag
}

export class ProjectFaceManager {
  readonly group = new THREE.Group();
  readonly faces: FaceSlot[] = [];
  private activeFaceIndex = 0;
  private pulseTime = 0;

  constructor(size: number, textureSize: number) {
    const half = size / 2;
    const configs: Array<{ name: FaceName; pos: THREE.Vector3; rot: THREE.Euler }> = [
      { name: 'posX', pos: new THREE.Vector3(half, 0, 0), rot: new THREE.Euler(0, Math.PI / 2, 0) },
      { name: 'negX', pos: new THREE.Vector3(-half, 0, 0), rot: new THREE.Euler(0, -Math.PI / 2, 0) },
      { name: 'posY', pos: new THREE.Vector3(0, half, 0), rot: new THREE.Euler(-Math.PI / 2, 0, 0) },
      { name: 'negY', pos: new THREE.Vector3(0, -half, 0), rot: new THREE.Euler(Math.PI / 2, 0, 0) },
      { name: 'posZ', pos: new THREE.Vector3(0, 0, half), rot: new THREE.Euler(0, 0, 0) },
      { name: 'negZ', pos: new THREE.Vector3(0, 0, -half), rot: new THREE.Euler(0, Math.PI, 0) },
    ];

    for (const cfg of configs) {
      const canvas = document.createElement('canvas');
      canvas.width = textureSize;
      canvas.height = textureSize;
      const ctx = canvas.getContext('2d')!;
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      const material = createFaceMaterial(texture, 0.8);
      const geometry = new THREE.PlaneGeometry(size * 0.92, size * 0.92);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.copy(cfg.pos);
      mesh.rotation.copy(cfg.rot);
      mesh.userData.faceName = cfg.name;

      this.faces.push({
        name: cfg.name,
        mesh,
        material,
        canvas,
        ctx,
        texture,
        projectId: null,
      });
      this.group.add(mesh);
    }
  }

  drawProject(slot: FaceSlot, project: Project, isActive: boolean): void {
    const activeKey = `${project.id}:${isActive ? '1' : '0'}`;
    if (slot.projectId === activeKey) return;
    slot.projectId = activeKey;

    const { canvas, ctx, texture, material } = slot;
    const s = canvas.width;
    const pad = s * 0.08;

    ctx.fillStyle = '#050508';
    ctx.fillRect(0, 0, s, s);

    ctx.strokeStyle = isActive ? '#00fff0' : '#ff00aa';
    ctx.lineWidth = isActive ? 6 : 3;
    ctx.strokeRect(pad * 0.5, pad * 0.5, s - pad, s - pad);

    ctx.font = `bold ${s * 0.09}px Orbitron, sans-serif`;
    ctx.fillStyle = '#00fff0';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    this.wrapText(ctx, project.title, pad, pad * 1.2, s - pad * 2, s * 0.11);

    ctx.font = `${s * 0.045}px IBM Plex Mono, monospace`;
    ctx.fillStyle = '#9898a8';
    this.wrapText(ctx, project.description, pad, s * 0.32, s - pad * 2, s * 0.055);

    const tagsY = s * 0.72;
    ctx.font = `${s * 0.035}px IBM Plex Mono, monospace`;
    let tagX = pad;
    for (const tag of project.tags.slice(0, 4)) {
      const tw = ctx.measureText(tag).width + s * 0.04;
      if (tagX + tw > s - pad) break;
      ctx.strokeStyle = '#9d00ff';
      ctx.strokeRect(tagX, tagsY, tw, s * 0.05);
      ctx.fillStyle = '#9d00ff';
      ctx.fillText(tag, tagX + s * 0.02, tagsY + s * 0.008);
      tagX += tw + s * 0.02;
    }

    const links: string[] = [];
    if (project.links.live) links.push('Live');
    if (project.links.repo) links.push('Repo');
    if (project.links.demo) links.push('Demo');
    ctx.fillStyle = '#b8ff00';
    ctx.font = `${s * 0.04}px IBM Plex Mono, monospace`;
    ctx.fillText(links.join(' · '), pad, s * 0.85);

    texture.needsUpdate = true;
    material.emissiveIntensity = isActive ? 2.2 : 0.6;
  }

  private wrapText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number,
  ): void {
    const words = text.split(' ');
    let line = '';
    let currentY = y;

    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, currentY);
        line = word;
        currentY += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, currentY);
  }

  updateAssignments(
    projects: Project[],
    projectIndex: number,
    frontFaceIndex: number,
    camera: THREE.Camera,
  ): void {
    this.activeFaceIndex = frontFaceIndex;

    const faceOrder = this.getFaceOrderByFrontness(camera);
    for (let i = 0; i < this.faces.length; i++) {
      const slot = this.faces[faceOrder[i]];
      const offset = i === 0 ? 0 : i;
      const idx = (projectIndex + offset) % projects.length;
      const isActive = faceOrder[i] === frontFaceIndex;
      this.drawProject(slot, projects[idx], isActive);
    }
  }

  getFrontFaceIndex(camera: THREE.Camera): number {
    const camPos = new THREE.Vector3();
    camera.getWorldPosition(camPos);

    let best = 0;
    let maxDot = -Infinity;
    const normal = new THREE.Vector3();
    const worldPos = new THREE.Vector3();
    const toCamera = new THREE.Vector3();
    const worldQuat = new THREE.Quaternion();

    for (let i = 0; i < this.faces.length; i++) {
      normal.set(0, 0, 1);
      this.faces[i].mesh.getWorldQuaternion(worldQuat);
      normal.applyQuaternion(worldQuat);

      this.faces[i].mesh.getWorldPosition(worldPos);
      toCamera.subVectors(camPos, worldPos).normalize();
      const dot = normal.dot(toCamera);
      if (dot > maxDot) {
        maxDot = dot;
        best = i;
      }
    }
    return best;
  }

  private getFaceOrderByFrontness(camera: THREE.Camera): number[] {
    const camPos = new THREE.Vector3();
    camera.getWorldPosition(camPos);
    const normal = new THREE.Vector3();
    const worldPos = new THREE.Vector3();
    const toCamera = new THREE.Vector3();
    const worldQuat = new THREE.Quaternion();

    return this.faces
      .map((face, index) => {
        normal.set(0, 0, 1);
        face.mesh.getWorldQuaternion(worldQuat);
        normal.applyQuaternion(worldQuat);
        face.mesh.getWorldPosition(worldPos);
        toCamera.subVectors(camPos, worldPos).normalize();
        return { index, dot: normal.dot(toCamera) };
      })
      .sort((a, b) => b.dot - a.dot)
      .map((item) => item.index);
  }

  tick(delta: number): void {
    this.pulseTime += delta;
    const pulse = Math.sin(this.pulseTime * 3) * 0.4 + 2.2;
    for (let i = 0; i < this.faces.length; i++) {
      const face = this.faces[i];
      if (i === this.activeFaceIndex) {
        face.material.emissiveIntensity = pulse;
      }
    }
  }
}
