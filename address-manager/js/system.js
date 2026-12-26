'use strict';
(() => {
  document.querySelectorAll('[data-setting]').forEach((box) => {
    box.addEventListener('change', async () => {
      try {
        await api('api/settings.php', { action: box.dataset.setting, value: box.checked ? 1 : 0 });
        toast('Impostazione salvata');
      } catch (err) {
        box.checked = !box.checked;
        toast(err.message, 'error');
      }
    });
  });

  $('#pwd-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const error = $('.form-error', form);
    error.hidden = true;
    try {
      if (form.elements.new.value !== form.elements.repeat.value) throw new Error('Le due password nuove non coincidono');
      await api('api/settings.php', { action: 'password', current: form.elements.current.value, new: form.elements.new.value });
      form.reset();
      toast('Password cambiata. Gli altri dispositivi dovranno accedere di nuovo.');
    } catch (err) {
      error.textContent = err.message;
      error.hidden = false;
    }
  });
})();
