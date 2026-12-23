import React from 'react';
import { CompanionRig, CompanionRigProps } from './CompanionRig';

/** Backward-compatible name retained for Home, outdoor World, and Cottage callers. */
export const CompanionCharacter: React.FC<CompanionRigProps> = (props) => <CompanionRig {...props} />;
