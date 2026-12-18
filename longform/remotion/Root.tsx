import React from 'react';
import {Composition} from 'remotion';
import {AlgiersDemo, DURATION, FPS} from '../algiers-demo/src/AlgiersDemo';

export const Root: React.FC = () => (
  <Composition id="AlgiersDemo" component={AlgiersDemo} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={1920} height={1080} />
);
