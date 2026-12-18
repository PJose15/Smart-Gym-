import { redirect } from 'next/navigation';

// Preserve bookmarked creation links.
export default function CreateProgram() {
  redirect('/programs/generate?mode=manual');
}
