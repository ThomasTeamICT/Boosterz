// Een vangnet rond een lui geladen deel van "Nieuwe cursus" (React.lazy): lukt het laden van het chunk niet (de verbinding viel
// weg), dan staat er `fout` in plaats van dat de hele pagina door een foutscherm vervangen wordt.

import { Component, type ReactNode } from 'react';

export class LuiGrens extends Component<{ children: ReactNode; fout: ReactNode }, { stuk: boolean }> {
  state = { stuk: false };

  static getDerivedStateFromError(): { stuk: boolean } {
    return { stuk: true };
  }

  render(): ReactNode {
    return this.state.stuk ? this.props.fout : this.props.children;
  }
}
