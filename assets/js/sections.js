// Fills every content section from the loaded CV. Add new section renderers here.
import { renderSkills } from './skills.js';
import { renderLanguages } from './languages.js';
import { renderCertifications } from './certifications.js';
import { renderStats } from './stats.js';
import { renderTimeline } from './timeline.js';
import { renderPortfolio } from './portfolio.js';
import { renderFooter } from './footer.js';

export function renderSections(cv) {
  renderStats(cv);
  renderSkills(cv);
  renderLanguages(cv);
  renderCertifications(cv);
  renderTimeline(cv);
  renderPortfolio(cv);
  renderFooter(cv);
}
