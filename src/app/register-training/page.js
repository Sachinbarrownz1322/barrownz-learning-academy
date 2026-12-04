import { redirect } from 'next/navigation';

export default function LegacyRegisterTrainingRedirect() {
  redirect('/RegisterForEnrollment');
}
