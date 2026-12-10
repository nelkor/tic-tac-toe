import { Game } from '../../../widgets/game';
import { Icon, Mark } from '../../../shared/ui';
import './game-page.scss';

export function GamePage() {
  return (
    <div className="page">
      <header className="page-header">
        <div className="brand"><span className="brand__symbol"><Mark value="X" /><Mark value="O" /></span><span>крестики-нолики</span></div>
        <span className="local-badge"><Icon name="people" />Игра для двоих</span>
      </header>
      <main><Game /></main>
      <footer className="page-footer"><span>Меньше суеты. Больше хороших партий.</span><span>8 × 8 клеток <span className="footer-divider">/</span> 4 в ряд для победы</span></footer>
    </div>
  );
}
