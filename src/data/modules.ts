import { MODULES_PART_1 } from './modulesPart1';
import { MODULES_PART_2 } from './modulesPart2';
import { MODULE_8_AI } from './module8Ai';
import { MODULE_9_MASTER } from './module9MasterPart2';
import { CourseModule } from '../types';

export const COURSE_MODULES: CourseModule[] = [
  ...MODULES_PART_1,
  ...MODULES_PART_2,
  MODULE_8_AI,
  MODULE_9_MASTER,
];
