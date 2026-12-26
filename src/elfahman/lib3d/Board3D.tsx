// The 3D picture INSIDE the board. One full-frame canvas (1080x1920) whose projection follows the board's rectangle on screen, so the board keeps its
// exact size and place, and the 3D stays sharp at any 2.5D zoom. Drawn by hand each frame: no useFrame, no clock, no react-three-fiber.
import React, {useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import * as T from 'three';
import type {Cam} from '../lib/camera';

export const BOARD = {x: 110, y: 106, w: 820, h: 910, border: 6, r: 14}; // = video #24 / #25 / #26, never changed
export const boardRect = (cam: Cam) => { const k = 1000 / (1000 - cam.z); return {k, x: 540 + (BOARD.x - cam.x) * k, y: 960 + (BOARD.y - cam.y) * k, w: BOARD.w * k, h: BOARD.h * k}; };
export type Stage = {scene: T.Scene; camera: T.PerspectiveCamera; update: (t: number) => void};

export const Board3D: React.FC<{t: number; cam: Cam; build: () => Promise<Stage>}> = ({t, cam, build}) => {
  const ref = useRef<HTMLCanvasElement>(null), R = useRef<T.WebGLRenderer | null>(null);
  const [stage, setStage] = useState<Stage | null>(null), [h] = useState(() => delayRender('3D board', {timeoutInMilliseconds: 120000}));
  useLayoutEffect(() => {
    const r = new T.WebGLRenderer({canvas: ref.current!, antialias: true, alpha: true, preserveDrawingBuffer: true}); r.setPixelRatio(1); r.setSize(1080, 1920, false); R.current = r;
    build().then(setStage); return () => r.dispose();
  }, []); // eslint-disable-line
  const b = boardRect(cam);
  useLayoutEffect(() => {
    if (!stage || !R.current) return;
    stage.update(t);
    const c = stage.camera; c.aspect = b.w / b.h; c.setViewOffset(b.w, b.h, -b.x, -b.y, 1080, 1920); c.updateProjectionMatrix();
    R.current.render(stage.scene, c); continueRender(h);
  });
  const i = BOARD.border * b.k, cl = (v: number) => Math.max(0, v), q = (BOARD.r - BOARD.border) * b.k;
  // a corner that lies outside the frame is not rounded (else the board's paper shows in the corners of the screen when the camera is INSIDE)
  const L = b.x + i < 0, U = b.y + i < 0, Rt = 1080 - b.x - b.w + i < 0, B = 1920 - b.y - b.h + i < 0, c = (a: boolean, d: boolean) => `${a || d ? 0 : q}px`;
  return <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920,
    clipPath: `inset(${cl(b.y + i)}px ${cl(1080 - b.x - b.w + i)}px ${cl(1920 - b.y - b.h + i)}px ${cl(b.x + i)}px round ${c(L, U)} ${c(Rt, U)} ${c(Rt, B)} ${c(L, B)})`}} />;
};
