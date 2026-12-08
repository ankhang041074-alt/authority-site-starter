import type { GuideArticle } from '@/types/editorial';
import { demoPortablePowerGuide } from './demo-portable-power-guide';

/**
 * Add your newly audited buying guides to this array.
 * Remove `demoPortablePowerGuide` once your first real cluster is ready.
 */
export const guides: GuideArticle[] = [demoPortablePowerGuide];
