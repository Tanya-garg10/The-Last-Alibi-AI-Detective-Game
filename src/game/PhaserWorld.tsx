import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import {
  EVIDENCE_ITEMS,
  ROOMS,
  SUSPECTS,
  type RoomId,
  type SuspectId,
} from '../data/mysteryCanonical';
import { useGameStore } from '../store/gameStore';
import { soundEngine } from '../audio/soundEngine';
import {
  ROOM_LAYOUTS,
  WALL_THICKNESS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type WorldDoor,
} from './worldData';

interface InteractTarget {
  kind: 'clue' | 'suspect' | 'door';
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
}

interface TouchVector {
  dx: number;
  dy: number;
}

export const PhaserWorld: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const touchVecRef = useRef<TouchVector>({ dx: 0, dy: 0 });
  const triggerInteractRef = useRef<(() => void) | null>(null);

  const currentRoom = useGameStore((s) => s.currentRoom);
  const discoveredEvidenceIds = useGameStore((s) => s.discoveredEvidenceIds);
  const activeModal = useGameStore((s) => s.activeModal);
  const showTouchControls = useGameStore((s) => s.settings.showTouchControls);

  const [promptTarget, setPromptTarget] = useState<InteractTarget | null>(null);
  const activeModalRef = useRef(activeModal);
  activeModalRef.current = activeModal;

  useEffect(() => {
    if (!containerRef.current) return;

    class DetectiveScene extends Phaser.Scene {
      private player!: Phaser.GameObjects.Container;
      private playerBody!: Phaser.GameObjects.Rectangle;
      private playerHead!: Phaser.GameObjects.Rectangle;
      private playerCoat!: Phaser.GameObjects.Rectangle;
      private playerShadow!: Phaser.GameObjects.Ellipse;
      private facing: 'down' | 'up' | 'left' | 'right' = 'down';
      private stepTimer = 0;

      private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
      private keys!: {
        w: Phaser.Input.Keyboard.Key;
        a: Phaser.Input.Keyboard.Key;
        s: Phaser.Input.Keyboard.Key;
        d: Phaser.Input.Keyboard.Key;
        e: Phaser.Input.Keyboard.Key;
        space: Phaser.Input.Keyboard.Key;
      };

      private roomGroup!: Phaser.GameObjects.Group;
      private rainGraphics!: Phaser.GameObjects.Graphics;
      private flickerOverlay!: Phaser.GameObjects.Rectangle;
      private rainDrops: Array<{ x: number; y: number; len: number; speed: number }> = [];
      private renderedRoomId: RoomId | null = null;
      private renderedEvidenceCount = -1;
      private doorCooldownUntil = 0;

      private clueMarkers: Map<string, Phaser.GameObjects.Container> = new Map();
      private promptRing!: Phaser.GameObjects.Arc;
      private activeTarget: InteractTarget | null = null;
      private transitioning = false;

      constructor() {
        super('DetectiveScene');
      }

      create() {
        this.roomGroup = this.add.group();
        this.rainGraphics = this.add.graphics().setDepth(90);
        this.flickerOverlay = this.add
          .rectangle(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT, 0xb91c1c, 0)
          .setDepth(88);

        for (let i = 0; i < 65; i++) {
          this.rainDrops.push({
            x: Math.random() * WORLD_WIDTH,
            y: Math.random() * WORLD_HEIGHT,
            len: 8 + Math.random() * 14,
            speed: 240 + Math.random() * 180,
          });
        }

        // Build crisp pixel-art detective sprite container
        this.playerShadow = this.add.ellipse(0, 14, 24, 10, 0x000000, 0.55);
        this.playerCoat = this.add.rectangle(0, 4, 18, 16, 0x7f1d1d).setStrokeStyle(1.5, 0x111827);
        this.playerBody = this.add.rectangle(0, 2, 14, 12, 0x292524);
        this.playerHead = this.add.rectangle(0, -10, 14, 13, 0xf3d2b3).setStrokeStyle(1.5, 0x111827);
        const hat = this.add.rectangle(0, -16, 18, 5, 0x1c1917).setStrokeStyle(1, 0xd97706);
        const collar = this.add.rectangle(0, -3, 12, 4, 0xd97706);

        this.player = this.add
          .container(400, 310, [
            this.playerShadow,
            this.playerCoat,
            this.playerBody,
            collar,
            this.playerHead,
            hat,
          ])
          .setDepth(40);

        this.promptRing = this.add
          .circle(0, 0, 22, 0xf59e0b, 0.14)
          .setStrokeStyle(1.5, 0xfbbf24, 0.85)
          .setVisible(false)
          .setDepth(35);

        if (this.input.keyboard) {
          this.input.keyboard.disableGlobalCapture();
          this.cursors = this.input.keyboard.createCursorKeys();
          this.keys = {
            w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W, false),
            a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A, false),
            s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S, false),
            d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D, false),
            e: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E, false),
            space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE, false),
          };
        }

        triggerInteractRef.current = () => {
          this.performInteraction();
        };

        this.syncRoom();
      }

      private syncRoom() {
        const state = useGameStore.getState();
        const roomId = state.currentRoom;
        const discoveredCount = state.discoveredEvidenceIds.length;

        if (this.renderedRoomId !== roomId) {
          this.renderedRoomId = roomId;
          this.renderedEvidenceCount = discoveredCount;
          this.buildRoomVisuals(roomId);
          this.player.setPosition(state.playerPos.x, state.playerPos.y);
          this.cameras.main.fadeIn(180, 9, 8, 11);
        } else if (this.renderedEvidenceCount !== discoveredCount) {
          this.renderedEvidenceCount = discoveredCount;
          this.refreshClueMarkers(roomId);
        }
      }

      private buildRoomVisuals(roomId: RoomId) {
        this.roomGroup.clear(true, true);
        this.clueMarkers.clear();

        const layout = ROOM_LAYOUTS[roomId];
        const g = this.add.graphics().setDepth(1);
        this.roomGroup.add(g);

        // Floor tiles (32x32 checkerboard pixel aesthetic)
        const tileSize = 32;
        for (let tx = 0; tx < WORLD_WIDTH; tx += tileSize) {
          for (let ty = 0; ty < WORLD_HEIGHT; ty += tileSize) {
            const alt = ((tx / tileSize + ty / tileSize) & 1) === 0;
            g.fillStyle(alt ? layout.floorPrimary : layout.floorSecondary, 1);
            g.fillRect(tx, ty, tileSize, tileSize);
            g.lineStyle(1, 0x000000, 0.22);
            g.strokeRect(tx, ty, tileSize, tileSize);
          }
        }

        // Walls & architectural trim
        g.fillStyle(layout.wallColor, 1);
        g.fillRect(0, 0, WORLD_WIDTH, WALL_THICKNESS);
        g.fillRect(0, WORLD_HEIGHT - WALL_THICKNESS, WORLD_WIDTH, WALL_THICKNESS);
        g.fillRect(0, 0, WALL_THICKNESS, WORLD_HEIGHT);
        g.fillRect(WORLD_WIDTH - WALL_THICKNESS, 0, WALL_THICKNESS, WORLD_HEIGHT);

        // Trim line
        g.lineStyle(2, layout.accentColor, 0.45);
        g.strokeRect(
          WALL_THICKNESS,
          WALL_THICKNESS,
          WORLD_WIDTH - WALL_THICKNESS * 2,
          WORLD_HEIGHT - WALL_THICKNESS * 2,
        );

        // Rainy Gothic Windows on north wall if indoor with windows
        if (layout.hasRainWindows) {
          for (const wx of [140, 600]) {
            g.fillStyle(0x0b1320, 1);
            g.fillRect(wx, 10, 76, 26);
            g.lineStyle(2, 0x3b2f2f, 1);
            g.strokeRect(wx, 10, 76, 26);
            g.lineBetween(wx + 38, 10, wx + 38, 36);
            // Light spill onto floor
            g.fillStyle(0x3b82f6, 0.05);
            g.fillRect(wx - 8, WALL_THICKNESS, 92, 54);
          }
        }

        // Room header plaque on wall
        const roomLabel = this.add
          .text(WORLD_WIDTH / 2, 22, `${ROOMS[roomId].name.toUpperCase()}  ·  ${ROOMS[roomId].floor.toUpperCase()}`, {
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '12px',
            color: '#f5ead6',
            backgroundColor: '#120f16',
            padding: { x: 10, y: 4 },
          })
          .setOrigin(0.5)
          .setDepth(20);
        this.roomGroup.add(roomLabel);

        // Draw props with detailed pixel geometry
        for (const prop of layout.props) {
          const pg = this.add.graphics().setDepth(15);
          this.roomGroup.add(pg);

          // Drop shadow
          pg.fillStyle(0x000000, 0.45);
          pg.fillRect(prop.x + 4, prop.y + 6, prop.w, prop.h);

          if (prop.kind === 'nexus_pedestal') {
            pg.fillStyle(0x27272a, 1);
            pg.fillRect(prop.x, prop.y, prop.w, prop.h);
            pg.lineStyle(2, 0xb91c1c, 0.85);
            pg.strokeRect(prop.x, prop.y, prop.w, prop.h);
            // Open steel case silhouette in center
            pg.fillStyle(0x52525b, 1);
            pg.fillRect(prop.x + 54, prop.y + 14, 52, 34);
            pg.fillStyle(0x7f1d1d, 1);
            pg.fillRect(prop.x + 60, prop.y + 20, 40, 22);
            pg.lineStyle(1, 0xfbbf24, 0.9);
            pg.strokeRect(prop.x + 60, prop.y + 20, 40, 22);
          } else if (prop.kind === 'computer_desk') {
            pg.fillStyle(0x292524, 1);
            pg.fillRect(prop.x, prop.y, prop.w, prop.h);
            pg.lineStyle(1.5, 0x57534e, 1);
            pg.strokeRect(prop.x, prop.y, prop.w, prop.h);
            for (let mx = prop.x + 18; mx < prop.x + prop.w - 28; mx += 52) {
              pg.fillStyle(0x09090b, 1);
              pg.fillRect(mx, prop.y + 8, 34, 22);
              pg.fillStyle(0xd97706, 0.85);
              pg.fillRect(mx + 3, prop.y + 11, 28, 14);
            }
          } else if (prop.kind === 'cctv_console') {
            pg.fillStyle(0x1f2937, 1);
            pg.fillRect(prop.x, prop.y, prop.w, prop.h);
            pg.lineStyle(2, 0xdc2626, 0.7);
            pg.strokeRect(prop.x, prop.y, prop.w, prop.h);
            for (let i = 0; i < 4; i++) {
              const mx = prop.x + 12 + i * 42;
              pg.fillStyle(i === 2 ? 0x450a0a : 0x064e3b, 1);
              pg.fillRect(mx, prop.y + 10, 34, 22);
              pg.lineStyle(1, 0x9ca3af, 0.6);
              pg.strokeRect(mx, prop.y + 10, 34, 22);
            }
          } else if (prop.kind === 'breaker_panel') {
            pg.fillStyle(0x334155, 1);
            pg.fillRect(prop.x, prop.y, prop.w, prop.h);
            pg.lineStyle(2, 0xf59e0b, 0.8);
            pg.strokeRect(prop.x, prop.y, prop.w, prop.h);
            pg.fillStyle(0x10b981, 1);
            pg.fillCircle(prop.x + 22, prop.y + 20, 4);
            pg.fillStyle(0xef4444, 1);
            pg.fillCircle(prop.x + 38, prop.y + 20, 4);
          } else if (prop.kind === 'bookshelf') {
            pg.fillStyle(0x451a03, 1);
            pg.fillRect(prop.x, prop.y, prop.w, prop.h);
            pg.lineStyle(1.5, 0x78350f, 1);
            pg.strokeRect(prop.x, prop.y, prop.w, prop.h);
            const colors = [0x991b1b, 0xd97706, 0x1e3a8a, 0x3f6212];
            for (let bx = prop.x + 8, idx = 0; bx < prop.x + prop.w - 12; bx += 12, idx++) {
              pg.fillStyle(colors[idx % colors.length], 1);
              pg.fillRect(bx, prop.y + 8, 8, 28);
            }
          } else if (prop.kind === 'water_tank') {
            pg.fillStyle(0x334155, 1);
            pg.fillRect(prop.x, prop.y, prop.w, prop.h);
            pg.lineStyle(2, 0x64748b, 1);
            pg.strokeRect(prop.x, prop.y, prop.w, prop.h);
            pg.lineBetween(prop.x, prop.y + 28, prop.x + prop.w, prop.y + 28);
            pg.lineBetween(prop.x, prop.y + 58, prop.x + prop.w, prop.y + 58);
          } else if (prop.kind === 'hvac_unit') {
            pg.fillStyle(0x27272a, 1);
            pg.fillRect(prop.x, prop.y, prop.w, prop.h);
            pg.lineStyle(2, 0xd97706, 0.6);
            pg.strokeRect(prop.x, prop.y, prop.w, prop.h);
            pg.lineStyle(1.5, 0x52525b, 1);
            pg.strokeCircle(prop.x + 36, prop.y + 39, 22);
            pg.strokeCircle(prop.x + 104, prop.y + 39, 22);
          } else if (prop.kind === 'vent_grate') {
            pg.fillStyle(0x0f172a, 1);
            pg.fillRect(prop.x, prop.y, prop.w, prop.h);
            pg.lineStyle(1.5, 0x64748b, 1);
            pg.strokeRect(prop.x, prop.y, prop.w, prop.h);
            for (let vx = prop.x + 8; vx < prop.x + prop.w - 6; vx += 10) {
              pg.lineBetween(vx, prop.y + 4, vx, prop.y + prop.h - 4);
            }
          } else {
            pg.fillStyle(0x2c2427, 1);
            pg.fillRect(prop.x, prop.y, prop.w, prop.h);
            pg.lineStyle(1.5, 0x52464a, 1);
            pg.strokeRect(prop.x, prop.y, prop.w, prop.h);
          }

          if (prop.label) {
            const lbl = this.add
              .text(prop.x + prop.w / 2, prop.y - 10, prop.label, {
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '10px',
                color: '#a89f91',
              })
              .setOrigin(0.5)
              .setDepth(21);
            this.roomGroup.add(lbl);
          }
        }

        // Doors
        for (const door of layout.doors) {
          const dg = this.add.graphics().setDepth(18);
          dg.fillStyle(0x451a03, 1);
          dg.fillRect(door.x, door.y, door.w, door.h);
          dg.lineStyle(2, 0xfbbf24, 0.9);
          dg.strokeRect(door.x, door.y, door.w, door.h);
          this.roomGroup.add(dg);

          const labelY =
            door.orientation === 'north'
              ? door.y + 40
              : door.orientation === 'south'
                ? door.y - 14
                : door.y - 12;
          const dLabel = this.add
            .text(door.x + door.w / 2, labelY, door.label, {
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '10px',
              color: '#fcd34d',
              backgroundColor: '#141018',
              padding: { x: 5, y: 2 },
            })
            .setOrigin(0.5)
            .setDepth(22);
          this.roomGroup.add(dLabel);

          // Clickable door hitbox
          const zone = this.add
            .zone(door.x + door.w / 2, door.y + door.h / 2, door.w + 24, door.h + 24)
            .setInteractive({ useHandCursor: true })
            .setDepth(25);
          zone.on('pointerdown', () => {
            if (activeModalRef.current !== 'none') return;
            this.enterDoor(door);
          });
          this.roomGroup.add(zone);
        }

        // Suspects
        for (const sp of layout.suspects) {
          const suspect = SUSPECTS[sp.suspectId];
          const sc = this.add.container(sp.x, sp.y).setDepth(38);
          const shadow = this.add.ellipse(0, 14, 22, 9, 0x000000, 0.5);
          const body = this.add.rectangle(0, 3, 16, 16, sp.shirtColor).setStrokeStyle(1.5, 0x09090b);
          const head = this.add.rectangle(0, -10, 14, 13, 0xeed0b5).setStrokeStyle(1.5, 0x09090b);
          const hair = this.add.rectangle(0, -16, 16, 6, sp.hairColor);
          const tag = this.add
            .text(0, -28, suspect.name, {
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '10px',
              color: '#fef3c7',
              backgroundColor: '#7f1d1d',
              padding: { x: 5, y: 2 },
            })
            .setOrigin(0.5);

          sc.add([shadow, body, head, hair, tag]);
          sc.setSize(34, 42).setInteractive({ useHandCursor: true });
          sc.on('pointerdown', () => {
            if (activeModalRef.current !== 'none') return;
            useGameStore.getState().openInterrogation(sp.suspectId);
          });

          // Subtle idle breathing tween
          this.tweens.add({
            targets: [body, head, hair],
            y: '+=1.5',
            duration: 1200,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          });

          this.roomGroup.add(sc);
        }

        this.refreshClueMarkers(roomId);
      }

      private refreshClueMarkers(roomId: RoomId) {
        for (const marker of this.clueMarkers.values()) {
          marker.destroy();
        }
        this.clueMarkers.clear();

        const layout = ROOM_LAYOUTS[roomId];
        const discoveredSet = new Set(useGameStore.getState().discoveredEvidenceIds);

        for (const clue of layout.clues) {
          const found = discoveredSet.has(clue.evidenceId);
          const container = this.add.container(clue.x, clue.y).setDepth(32);

          const orb = this.add
            .circle(0, 0, found ? 7 : 10, found ? 0x3f3f46 : 0xf59e0b, found ? 0.45 : 0.9)
            .setStrokeStyle(2, found ? 0x71717a : 0xfef3c7, 0.9);
          const inner = this.add.rectangle(0, 0, 6, 6, found ? 0x9ca3af : 0x7f1d1d);
          container.add([orb, inner]);

          if (!found) {
            this.tweens.add({
              targets: orb,
              scaleX: 1.25,
              scaleY: 1.25,
              alpha: 0.55,
              duration: 900,
              yoyo: true,
              repeat: -1,
            });
          }

          container.setSize(36, 36).setInteractive({ useHandCursor: true });
          container.on('pointerdown', () => {
            if (activeModalRef.current !== 'none') return;
            const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, clue.x, clue.y);
            if (dist <= 130) {
              this.inspectClue(clue.evidenceId);
            } else {
              // Walk hint or direct inspect if close enough
              this.inspectClue(clue.evidenceId);
            }
          });

          this.clueMarkers.set(clue.evidenceId, container);
          this.roomGroup.add(container);
        }
      }

      private inspectClue(evidenceId: string) {
        const collected = useGameStore.getState().collectEvidence(evidenceId);
        if (collected) {
          const marker = this.clueMarkers.get(evidenceId);
          if (marker) {
            const burst = this.add.circle(marker.x, marker.y, 12, 0xfbbf24, 0.65).setDepth(60);
            this.tweens.add({
              targets: burst,
              scale: 3.5,
              alpha: 0,
              duration: 420,
              onComplete: () => burst.destroy(),
            });
          }
        } else {
          useGameStore.getState().setActiveModal('notebook');
        }
      }

      private enterDoor(door: WorldDoor) {
        if (this.transitioning || this.time.now < this.doorCooldownUntil) return;
        this.transitioning = true;
        this.doorCooldownUntil = this.time.now + 550;
        this.cameras.main.fadeOut(160, 9, 8, 11);
        this.time.delayedCall(160, () => {
          useGameStore.getState().moveToRoom(door.targetRoom, {
            x: door.spawnX,
            y: door.spawnY,
          });
          this.transitioning = false;
        });
      }

      private performInteraction() {
        if (activeModalRef.current !== 'none' || !this.activeTarget) return;
        const target = this.activeTarget;
        if (target.kind === 'clue') {
          this.inspectClue(target.id);
        } else if (target.kind === 'suspect') {
          useGameStore.getState().openInterrogation(target.id as SuspectId);
        } else if (target.kind === 'door') {
          const layout = ROOM_LAYOUTS[useGameStore.getState().currentRoom];
          const door = layout.doors.find((d) => d.targetRoom === target.id);
          if (door) this.enterDoor(door);
        }
      }

      private collidesWithRoom(nx: number, ny: number, roomId: RoomId): boolean {
        const pad = 12;
        if (
          nx - pad < WALL_THICKNESS ||
          nx + pad > WORLD_WIDTH - WALL_THICKNESS ||
          ny - pad < WALL_THICKNESS ||
          ny + pad > WORLD_HEIGHT - WALL_THICKNESS
        ) {
          return true;
        }
        const layout = ROOM_LAYOUTS[roomId];
        for (const p of layout.props) {
          if (p.kind === 'vent_grate') continue; // Walkable grate
          if (
            nx + pad > p.x &&
            nx - pad < p.x + p.w &&
            ny + pad > p.y &&
            ny - pad < p.y + p.h
          ) {
            return true;
          }
        }
        return false;
      }

      update(time: number, delta: number) {
        this.syncRoom();

        const roomId = useGameStore.getState().currentRoom;
        const layout = ROOM_LAYOUTS[roomId];

        // Rain & Flicker animation
        this.rainGraphics.clear();
        if (layout.isOutdoorRain || layout.hasRainWindows) {
          const dt = delta / 1000;
          this.rainGraphics.lineStyle(
            layout.isOutdoorRain ? 1.4 : 1,
            0x93c5fd,
            layout.isOutdoorRain ? 0.35 : 0.12,
          );
          for (const drop of this.rainDrops) {
            drop.y += drop.speed * dt;
            drop.x -= drop.speed * 0.16 * dt;
            if (drop.y > WORLD_HEIGHT) {
              drop.y = -10;
              drop.x = Math.random() * WORLD_WIDTH;
            }
            if (drop.x < 0) drop.x = WORLD_WIDTH;
            if (layout.isOutdoorRain || (drop.y < 36 && ((drop.x > 140 && drop.x < 216) || (drop.x > 600 && drop.x < 676)))) {
              this.rainGraphics.lineBetween(drop.x, drop.y, drop.x - 2, drop.y + drop.len);
            }
          }
        }

        // Subtle lab/security monitor flicker
        if (roomId === 'science_lab' || roomId === 'security_room') {
          const pulse = Math.sin(time * 0.004) > 0.92 ? 0.09 : 0.02;
          this.flickerOverlay.setAlpha(pulse);
        } else {
          this.flickerOverlay.setAlpha(0);
        }

        // Pause movement if modal is open
        if (activeModalRef.current !== 'none' || this.transitioning) {
          return;
        }

        // Gather input
        let dx = touchVecRef.current.dx;
        let dy = touchVecRef.current.dy;

        if (this.cursors) {
          if (this.cursors.left.isDown || this.keys.a.isDown) dx -= 1;
          if (this.cursors.right.isDown || this.keys.d.isDown) dx += 1;
          if (this.cursors.up.isDown || this.keys.w.isDown) dy -= 1;
          if (this.cursors.down.isDown || this.keys.s.isDown) dy += 1;
        }

        if (dx !== 0 || dy !== 0) {
          const len = Math.hypot(dx, dy);
          dx /= len;
          dy /= len;

          if (Math.abs(dx) > Math.abs(dy)) {
            this.facing = dx > 0 ? 'right' : 'left';
          } else {
            this.facing = dy > 0 ? 'down' : 'up';
          }

          const speed = 195 * (delta / 1000);
          const nextX = this.player.x + dx * speed;
          const nextY = this.player.y + dy * speed;

          if (!this.collidesWithRoom(nextX, this.player.y, roomId)) {
            this.player.x = nextX;
          }
          if (!this.collidesWithRoom(this.player.x, nextY, roomId)) {
            this.player.y = nextY;
          }

          useGameStore.getState().setPlayerPos({ x: this.player.x, y: this.player.y });

          // Bobbing walk cycle & footstep SFX
          this.playerBody.y = 2 + Math.sin(time * 0.02) * 1.5;
          this.playerHead.y = -10 + Math.sin(time * 0.02) * 1.5;
          if (time - this.stepTimer > 310) {
            this.stepTimer = time;
            soundEngine.play('sfx_footstep');
          }
        } else {
          this.playerBody.y = 2;
          this.playerHead.y = -10;
        }

        // Check nearest interactable target
        let bestTarget: InteractTarget | null = null;
        let bestDist = 72;
        const discoveredSet = new Set(useGameStore.getState().discoveredEvidenceIds);

        for (const clue of layout.clues) {
          const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, clue.x, clue.y);
          if (d < bestDist) {
            bestDist = d;
            const ev = EVIDENCE_ITEMS.find((item) => item.id === clue.evidenceId);
            const already = discoveredSet.has(clue.evidenceId);
            bestTarget = {
              kind: 'clue',
              id: clue.evidenceId,
              label: already ? `Review ${ev?.name ?? clue.label}` : `Inspect ${clue.label}`,
              sublabel: already ? 'Already in Notebook' : 'New Clue',
              x: clue.x,
              y: clue.y,
            };
          }
        }

        for (const sp of layout.suspects) {
          const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, sp.x, sp.y);
          if (d < bestDist) {
            bestDist = d;
            const suspect = SUSPECTS[sp.suspectId];
            bestTarget = {
              kind: 'suspect',
              id: sp.suspectId,
              label: `Interrogate ${suspect.name}`,
              sublabel: suspect.role,
              x: sp.x,
              y: sp.y,
            };
          }
        }

        for (const door of layout.doors) {
          const cx = door.x + door.w / 2;
          const cy = door.y + door.h / 2;
          const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, cx, cy);
          // Auto-transition when right against door threshold
          if (d < 34 && this.time.now > this.doorCooldownUntil) {
            this.enterDoor(door);
            return;
          }
          if (d < bestDist) {
            bestDist = d;
            bestTarget = {
              kind: 'door',
              id: door.targetRoom,
              label: `Enter ${ROOMS[door.targetRoom].name}`,
              sublabel: door.label,
              x: cx,
              y: cy,
            };
          }
        }

        this.activeTarget = bestTarget;
        if (bestTarget) {
          this.promptRing.setPosition(bestTarget.x, bestTarget.y).setVisible(true);
        } else {
          this.promptRing.setVisible(false);
        }

        setPromptTarget((prev) => {
          if (prev?.id === bestTarget?.id && prev?.kind === bestTarget?.kind) return prev;
          return bestTarget;
        });

        if (
          this.keys &&
          (Phaser.Input.Keyboard.JustDown(this.keys.e) ||
            Phaser.Input.Keyboard.JustDown(this.keys.space))
        ) {
          this.performInteraction();
        }
      }
    }

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: containerRef.current,
      width: WORLD_WIDTH,
      height: WORLD_HEIGHT,
      backgroundColor: '#09080b',
      pixelArt: true,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [DetectiveScene],
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  // Keep clue markers synced when evidence changes externally
  useEffect(() => {
    // Handled inside DetectiveScene.update via syncRoom()
  }, [currentRoom, discoveredEvidenceIds]);

  const setTouchDir = (dx: number, dy: number) => {
    touchVecRef.current = { dx, dy };
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-[#09080b] overflow-hidden select-none">
      <div ref={containerRef} className="w-full h-full flex items-center justify-center" />

      {/* Floating interaction prompt bar */}
      {promptTarget && activeModal === 'none' && (
        <div className="absolute bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-4 py-2.5 bg-[#141118]/95 border border-amber-400/40 rounded-lg shadow-2xl">
          <button
            type="button"
            onClick={() => triggerInteractRef.current?.()}
            className="px-2.5 py-1 text-xs font-mono-tabular font-bold bg-amber-500 text-black rounded hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            E
          </button>
          <div className="text-left">
            <div className="text-sm font-semibold text-amber-100 leading-tight">
              {promptTarget.label}
            </div>
            <div className="text-xs text-amber-200/70 font-mono-tabular">
              {promptTarget.sublabel}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Touch Controls */}
      {showTouchControls && activeModal === 'none' && (
        <div className="absolute inset-x-4 bottom-4 z-20 flex items-end justify-between pointer-events-none">
          <div className="grid grid-cols-3 gap-1.5 pointer-events-auto bg-[#141118]/80 p-2 rounded-xl border border-amber-200/15">
            <div />
            <button
              type="button"
              onPointerDown={() => setTouchDir(0, -1)}
              onPointerUp={() => setTouchDir(0, 0)}
              onPointerLeave={() => setTouchDir(0, 0)}
              className="w-11 h-11 rounded bg-[#231d29] active:bg-amber-600/60 text-amber-100 font-bold text-sm"
              aria-label="Move Up"
            >
              ▲
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => setTouchDir(-1, 0)}
              onPointerUp={() => setTouchDir(0, 0)}
              onPointerLeave={() => setTouchDir(0, 0)}
              className="w-11 h-11 rounded bg-[#231d29] active:bg-amber-600/60 text-amber-100 font-bold text-sm"
              aria-label="Move Left"
            >
              ◀
            </button>
            <button
              type="button"
              onPointerDown={() => setTouchDir(0, 1)}
              onPointerUp={() => setTouchDir(0, 0)}
              onPointerLeave={() => setTouchDir(0, 0)}
              className="w-11 h-11 rounded bg-[#231d29] active:bg-amber-600/60 text-amber-100 font-bold text-sm"
              aria-label="Move Down"
            >
              ▼
            </button>
            <button
              type="button"
              onPointerDown={() => setTouchDir(1, 0)}
              onPointerUp={() => setTouchDir(0, 0)}
              onPointerLeave={() => setTouchDir(0, 0)}
              className="w-11 h-11 rounded bg-[#231d29] active:bg-amber-600/60 text-amber-100 font-bold text-sm"
              aria-label="Move Right"
            >
              ▶
            </button>
          </div>

          <button
            type="button"
            onClick={() => triggerInteractRef.current?.()}
            className="pointer-events-auto w-16 h-16 rounded-full bg-red-800/90 active:bg-red-700 border-2 border-amber-400/70 text-amber-100 font-mono-tabular font-bold text-xs shadow-lg"
          >
            INSPECT
          </button>
        </div>
      )}
    </div>
  );
};
