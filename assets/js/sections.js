// Fills every content section from the loaded CV. Add new section renderers here.
import { renderSkills } from './skills.js';
import { renderLanguages } from './languages.js';
import { renderCertifications } from './certifications.js';
import { renderTimeline } from './timeline.js';

export function renderSections(cv) {
  renderSkills(cv);
  renderLanguages(cv);
  renderCertifications(cv);
  renderTimeline(cv);
}
