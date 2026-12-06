import React from 'react';
import { Composition } from 'remotion';
import { SqlBookPromo } from './SqlBookPromo';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="SqlBookPromo"
      component={SqlBookPromo}
      durationInFrames={840}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
