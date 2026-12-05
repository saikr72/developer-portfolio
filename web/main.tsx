const filters = document.querySelector<HTMLElement>('.filters');
const projects = document.querySelectorAll<HTMLElement>('.project');
const buttons = document.querySelectorAll<HTMLButtonElement>('[data-filter]');
const counter = document.querySelector<HTMLElement>('[data-result-count]');

function show(scope: string) {
  let count = 0;
  for (const project of projects) {
    project.hidden = scope !== 'All' && project.dataset.scope !== scope;
    if (!project.hidden) count++;
  }
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === scope));
  if (counter) counter.textContent = count + (count === 1 ? ' project shown' : ' projects shown');
}

if (filters) {
  filters.hidden = false;
  for (const button of buttons) button.addEventListener('click', () => show(button.dataset.filter ?? 'All'));
}

function revealLinkedProject() {
  const project = document.getElementById(location.hash.slice(1));
  if (project?.matches('.project')) {
    if (project.hidden) show('All');
    const details = project.querySelector('details');
    if (details) details.open = true;
    project.scrollIntoView();
  }
}

window.addEventListener('hashchange', revealLinkedProject);
revealLinkedProject();
