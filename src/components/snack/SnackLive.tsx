import SnackGame from './SnackGame';

// Snack Pack sayfasının canlı katmanları (kind: 'live', adı 'snack-' ile başlar); yalnızca bu sayfada yüklenir
export default function SnackLive({ name, w }: { name: string; w: number }) {
  switch (name) {
    case 'snack-game':
      return <SnackGame w={w} />;
    default:
      return null;
  }
}
