import React from 'react';
import {Composition} from 'remotion';
import {FPS} from '../../../../../src/elfahman/lib/anim';
import {KNUCKLES_DURATION_S, Knuckles} from '../../27-knuckles/code/Knuckles';
import {COTTON_DURATION_S, Cotton} from './Cotton';
import {Thumb28} from './Thumb28';

// Episode 28 entry (kept inside the episode folder): #28, a 30 fps preview of it, the thumbnail, and #27 for the layout comparison.
export const Root28: React.FC = () => (
  <>
    <Composition id="Elfahman28Cotton" component={Cotton} defaultProps={{rest: false, bare: false}} durationInFrames={Math.round(COTTON_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman28Preview" component={Cotton} defaultProps={{rest: false, bare: false}} durationInFrames={Math.round(COTTON_DURATION_S * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Elfahman28Thumb" component={Thumb28} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman27Knuckles" component={Knuckles} defaultProps={{rest: false, bare: false}} durationInFrames={Math.round(KNUCKLES_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
  </>
);
