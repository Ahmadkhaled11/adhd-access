import * as core from '@adhd-access/core';
import { createBionicController } from '@adhd-access/dom';
import { createReaderMode, createReadingRuler } from '@adhd-access/focus';

const api = {
  ...core,
  createBionicController,
  createReaderMode,
  createReadingRuler
};

declare global {
  interface Window {
    ADHDAccess?: typeof api;
  }
}

if (typeof window !== 'undefined') {
  window.ADHDAccess = api;
}

export * from './index';
export default api;
