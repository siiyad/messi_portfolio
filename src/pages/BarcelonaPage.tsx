import React from 'react';
import { ClubPageBase } from './ClubPageBase';

export const BarcelonaPage: React.FC = () => {
  return (
    <ClubPageBase clubId="barcelona">
      {/* Barcelona-specific additional content can go here */}
    </ClubPageBase>
  );
};