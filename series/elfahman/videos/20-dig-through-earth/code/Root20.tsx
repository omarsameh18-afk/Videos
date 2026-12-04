import React from 'react';
import {Composition} from 'remotion';
import {FPS} from '../../../../../src/elfahman/lib/anim';
import {Internet, INTERNET_DURATION_S} from '../../../../../src/elfahman/videos/Internet';
import {Dig, DIG_DURATION_S} from './Dig';

// Episode 20 entry (kept inside the episode folder): #20 + video #19 (for the side-by-side layout check).
export const Root20: React.FC = () => (
  <>
    <Composition id="Elfahman20Dig" component={Dig} durationInFrames={Math.round(DIG_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman19Internet" component={Internet} durationInFrames={Math.round(INTERNET_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
  </>
);
