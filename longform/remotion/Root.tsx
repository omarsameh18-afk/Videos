import React from 'react';
import {Composition} from 'remotion';
import {AlgiersDemo, DURATION, FPS} from '../algiers-demo/src/AlgiersDemo';
import {AlgiersV2, DURATION as DURATION_V2} from '../algiers-v2/src/AlgiersV2';
import {CastSheet} from '../algiers-v2/src/CastSheet';

export const Root: React.FC = () => (
  <>
    <Composition id="AlgiersDemo" component={AlgiersDemo} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="AlgiersV2" component={AlgiersV2} durationInFrames={Math.round(DURATION_V2 * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="CastSheet" component={CastSheet} durationInFrames={60} fps={30} width={1920} height={1080} />
  </>
);
