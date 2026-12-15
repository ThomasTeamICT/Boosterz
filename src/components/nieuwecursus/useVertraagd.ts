import { useEffect, useState } from 'react';

/** De waarde pas doorgeven nadat ze even stil bleef: zo leest een schermlezer niet bij elke toets een nieuwe melding voor. */
export function useVertraagd<T>(waarde: T, ms: number): T {
  const [vertraagd, setVertraagd] = useState(waarde);
  useEffect(() => {
    const t = setTimeout(() => setVertraagd(waarde), ms);
    return () => clearTimeout(t);
  }, [waarde, ms]);
  return vertraagd;
}
