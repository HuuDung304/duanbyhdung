import { sanitizeHTML } from '../safe-html.js';
// A native modal dialog requires an explicit confirmation, with optional typed text.
let pending = false;
export async function requestDestructiveConfirmation({ title, message, phrase }) {
  if (pending) return false;
  pending = true;
  return new Promise(resolve => {
    const dialog = document.createElement('dialog');
    dialog.className = 'danger-confirm';
    dialog.setAttribute('aria-labelledby', 'dangerConfirmTitle');
    dialog.setAttribute('aria-describedby', 'dangerConfirmMessage');
    const prompt = phrase ? '<label for="dangerConfirmInput"></label><input id="dangerConfirmInput" autocomplete="off" spellcheck="false">' : '';
    dialog.innerHTML = sanitizeHTML(`<form method="dialog"><h2 id="dangerConfirmTitle"></h2><p id="dangerConfirmMessage"></p>${prompt}<div><button type="button" data-cancel>Hủy</button><button type="submit" data-confirm>Xác nhận xóa</button></div></form>`);
    dialog.querySelector('h2').textContent = title;
    dialog.querySelector('p').textContent = message;
    const input = dialog.querySelector('input');
    if (input) {
      dialog.querySelector('label').textContent = `Nhập ${phrase} để xác nhận:`;
      const confirm = dialog.querySelector('[data-confirm]');
      confirm.disabled = true;
      input.addEventListener('input', () => { confirm.disabled = input.value.trim() !== phrase; });
    }
    dialog.querySelector('[data-cancel]').addEventListener('click', () => dialog.close('cancel'));
    dialog.querySelector('form').addEventListener('submit', event => {
      event.preventDefault();
      if (!input || input.value.trim() === phrase) dialog.close('confirmed');
    });
    dialog.addEventListener('close', () => {
      const accepted = dialog.returnValue === 'confirmed';
      dialog.remove(); pending = false; resolve(accepted);
    }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
    dialog.querySelector('[data-cancel]').focus();
  });
}
