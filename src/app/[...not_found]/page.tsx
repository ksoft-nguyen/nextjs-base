import { notFound } from 'next/navigation';
export const metadata = {
  title: 'Comming soon',
};
export default function NotFoundCatchAll() {
  notFound();
}
