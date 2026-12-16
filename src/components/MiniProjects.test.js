import { fireEvent, render, screen, within } from '@testing-library/react';
import MiniProjects from './MiniProjects';

beforeAll(() => {
  // jsdom does not implement the native dialog lifecycle.
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };
});

test('opens previews on demand and switches the preview and destination together', () => {
  render(<MiniProjects />);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(document.querySelector('iframe')).toBeNull();

  fireEvent.click(
    screen.getByRole('button', { name: 'Explore mini projects' })
  );
  const dialog = screen.getByRole('dialog', { name: 'Mini projects' });
  expect(dialog).toHaveAttribute('open');
  expect(document.body.style.overflow).toBe('hidden');
  expect(screen.getByTitle('Suspicious Keeper live preview')).toHaveAttribute(
    'src',
    'https://drineruu.github.io/suspicious-keeper/'
  );

  fireEvent.click(
    within(dialog).getByRole('button', { name: /Ministry Tracker/ })
  );
  expect(screen.queryByTitle('Suspicious Keeper live preview')).toBeNull();
  expect(screen.getByTitle('Ministry Tracker live preview')).toHaveAttribute(
    'src',
    'https://jw-ministry-tracker.netlify.app/#/territories'
  );
  const openLink = within(dialog).getByRole('link', { name: /Open project/ });
  expect(openLink).toHaveAttribute(
    'href',
    'https://jw-ministry-tracker.netlify.app/#/territories'
  );
  expect(openLink).toHaveAttribute('target', '_blank');
  expect(openLink).toHaveAttribute('rel', 'noopener noreferrer');

  fireEvent.click(screen.getByRole('button', { name: 'Close mini projects' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(document.querySelector('iframe')).toBeNull();
  expect(document.body.style.overflow).toBe('');
  expect(
    screen.getByRole('button', { name: 'Explore mini projects' })
  ).toHaveFocus();
});

test('dismisses on native Escape cancellation and backdrop click, preserving scroll state', () => {
  document.body.style.overflow = 'auto';
  const { unmount } = render(<MiniProjects />);
  const openButton = screen.getByRole('button', {
    name: 'Explore mini projects',
  });
  fireEvent.click(openButton);

  fireEvent(
    screen.getByRole('dialog'),
    new Event('cancel', { cancelable: true })
  );
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(document.body.style.overflow).toBe('auto');

  fireEvent.click(openButton);
  fireEvent.click(screen.getByRole('heading', { name: 'Suspicious Keeper' }));
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('dialog'));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

  fireEvent.click(openButton);
  unmount();
  expect(document.body.style.overflow).toBe('auto');
  document.body.style.overflow = '';
});
