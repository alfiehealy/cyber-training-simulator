import type { Exercise } from '../types';
import { carParkCode } from './car-park-code';
import { changedBankDetails } from './changed-bank-details';
import { contractorAtTheDoor } from './contractor-at-the-door';
import { customerExport } from './customer-export';
import { hotelWifi } from './hotel-wifi';
import { lateNightPrompts } from './late-night-prompts';
import { leftOnTheTrain } from './left-on-the-train';
import { mondayInbox } from './monday-inbox';
import { payslipNotice } from './payslip-notice';
import { serviceDeskCall } from './service-desk-call';
import { sharedWithYou } from './shared-with-you';
import { summariseThis } from './summarise-this';
import { voiceNote } from './voice-note';

/** Everything in the library, in the order it is listed there. */
export const exercises: Exercise[] = [
  payslipNotice,
  mondayInbox,
  carParkCode,
  changedBankDetails,
  serviceDeskCall,
  voiceNote,
  lateNightPrompts,
  sharedWithYou,
  customerExport,
  summariseThis,
  contractorAtTheDoor,
  leftOnTheTrain,
  hotelWifi,
];

export function findExercise(id: string | undefined): Exercise | undefined {
  return exercises.find((exercise) => exercise.id === id);
}
