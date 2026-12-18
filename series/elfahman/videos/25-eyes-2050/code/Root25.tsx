import React from 'react';
import {Composition} from 'remotion';
import {FPS} from '../../../../../src/elfahman/lib/anim';
import {Hitch, THUMB_DURATION_S} from '../../24-hitchhiker-thumb/code/Hitch';
import {Eyes, EYES_DURATION_S} from './Eyes';
import {Thumb25} from './Thumb25';
import {EyesV2, EYES_V2_DURATION_S} from './EyesV2';

// Episode 25 entry (kept inside the episode folder): #25 + video #24 (for the side-by-side layout / frame-0 checks).
export const Root25: React.FC = () => (
  <>
    <Composition id="Elfahman25Eyes" component={Eyes} durationInFrames={Math.round(EYES_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman25EyesV2" component={EyesV2} durationInFrames={Math.round(EYES_V2_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman25Thumb" component={Thumb25} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Elfahman24Hitch" component={Hitch} durationInFrames={Math.round(THUMB_DURATION_S * FPS)} fps={FPS} width={1080} height={1920} />
  </>
);
