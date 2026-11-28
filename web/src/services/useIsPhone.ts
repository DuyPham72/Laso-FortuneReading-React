import { useEffect, useState } from 'react';

const QUERY = '(max-width: 640px)';
/** True on phone-width screens; phones get a shorter, step-by-step layout. */
export function useIsPhone() {
  const [phone, setPhone] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(QUERY).matches);
  useEffect(() => {
    const mq = matchMedia(QUERY), f = () => setPhone(mq.matches);
    mq.addEventListener('change', f); return () => mq.removeEventListener('change', f);
  }, []);
  return phone;
}
