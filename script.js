(() => {
  const THEME_KEY = 'portfolio-theme';
  const root = document.documentElement;
  const body = document.body;
  const themeToggle = document.querySelector('.theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const getStoredTheme = () => {
    try {
      const value = localStorage.getItem(THEME_KEY);
      return value === 'dark' || value === 'light' ? value : 'light';
    } catch {
      return 'light';
    }
  };

  const applyTheme = (theme) => {
    const isDark = theme === 'dark';
    root.setAttribute('data-theme', theme);
    body.setAttribute('data-theme', theme);

    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.textContent = isDark ? 'Modo claro' : 'Modo escuro';
    }

    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#161311' : '#f7f1eb');
    }

    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage failures in restricted contexts.
    }
  };

  applyTheme(getStoredTheme());

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextTheme = body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
    });
  }

  // Mobile navigation menu
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  if (menuToggle && mainNav) {
    const closeMenu = () => {
      mainNav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.textContent = 'Menu';
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.textContent = isOpen ? 'Fechar' : 'Menu';
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mainNav.classList.contains('is-open')) {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  // Portfolio filters (page2.html)
  const filterButtons = document.querySelectorAll('[data-filter]');
  const projectCards = document.querySelectorAll('[data-category]');

  if (filterButtons.length > 0 && projectCards.length > 0) {
    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.dataset.filter;

        filterButtons.forEach((btn) => {
          const active = btn === button;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', String(active));
        });

        projectCards.forEach((card) => {
          const matches = filter === 'all' || card.dataset.category === filter;
          card.hidden = !matches;
        });
      });
    });
  }

  // Copy buttons (PAGINA3.html)
  const copyButtons = document.querySelectorAll('[data-copy]');

  copyButtons.forEach((button) => {
    const originalLabel = button.textContent;
    let resetTimer;

    button.addEventListener('click', async () => {
      const value = button.dataset.copy;
      if (!value) return;

      let copied = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(value);
          copied = true;
        }
      } catch {
        copied = false;
      }

      if (!copied) {
        const temp = document.createElement('textarea');
        temp.value = value;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        copied = document.execCommand('copy');
        document.body.removeChild(temp);
      }

      if (copied) {
        button.textContent = 'Copiado!';
        button.classList.add('is-copied');
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          button.textContent = originalLabel;
          button.classList.remove('is-copied');
        }, 2000);
      }
    });
  });

  // Contact form validation and mailto handoff (formulario.html)
  const contactForm = document.getElementById('contactForm');

  if (contactForm) {
    const feedback = document.getElementById('formFeedback');
    const feedbackSummary = document.getElementById('feedbackSummary');
    const mailtoLink = document.getElementById('mailtoHandoff');
    const resetButton = document.getElementById('newMessageButton');

    const fields = {
      nome: document.getElementById('nome'),
      nascimento: document.getElementById('nascimento'),
      email: document.getElementById('email'),
      assunto: document.getElementById('assunto'),
      mensagem: document.getElementById('mensagem'),
    };

    const setFieldError = (input, message) => {
      if (!input) return;
      const errorEl = document.getElementById(`${input.id}Error`);
      input.classList.toggle('is-invalid', Boolean(message));
      input.setAttribute('aria-invalid', String(Boolean(message)));
      if (errorEl) {
        errorEl.textContent = message;
      }
    };

    const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

    const validateForm = () => {
      let isValid = true;
      let firstInvalid = null;

      const markInvalid = (input, message) => {
        setFieldError(input, message);
        isValid = false;
        if (!firstInvalid && input) firstInvalid = input;
      };

      const nome = fields.nome.value.trim();
      if (nome.length < 2) {
        markInvalid(fields.nome, 'Informe seu nome completo (pelo menos 2 caracteres).');
      } else {
        setFieldError(fields.nome, '');
      }

      const nascimento = fields.nascimento.value;
      if (nascimento) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dateValue = new Date(`${nascimento}T00:00:00`);
        if (Number.isNaN(dateValue.getTime()) || dateValue > today) {
          markInvalid(fields.nascimento, 'Informe uma data de nascimento válida (não pode ser futura).');
        } else {
          setFieldError(fields.nascimento, '');
        }
      } else {
        setFieldError(fields.nascimento, '');
      }

      const email = fields.email.value.trim();
      if (!validateEmail(email)) {
        markInvalid(fields.email, 'Informe um e-mail válido.');
      } else {
        setFieldError(fields.email, '');
      }

      const mensagem = fields.mensagem.value.trim();
      if (mensagem.length < 10) {
        markInvalid(fields.mensagem, 'Escreva uma mensagem com pelo menos 10 caracteres.');
      } else {
        setFieldError(fields.mensagem, '');
      }

      if (firstInvalid) firstInvalid.focus();
      return isValid;
    };

    Object.values(fields).forEach((input) => {
      if (!input) return;
      input.addEventListener('input', () => {
        if (input.classList.contains('is-invalid')) {
          setFieldError(input, '');
        }
      });
    });

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!validateForm()) {
        if (feedback) feedback.hidden = true;
        return;
      }

      const nome = fields.nome.value.trim();
      const nascimento = fields.nascimento.value;
      const email = fields.email.value.trim();
      const assunto = fields.assunto.value;
      const mensagem = fields.mensagem.value.trim();

      const bodyLines = [
        `Nome: ${nome}`,
        `E-mail: ${email}`,
      ];
      if (nascimento) {
        const [year, month, day] = nascimento.split('-');
        bodyLines.push(`Data de nascimento: ${day}/${month}/${year}`);
      }
      bodyLines.push(`Assunto: ${assunto}`, '', mensagem);

      if (mailtoLink) {
        const subjectEncoded = encodeURIComponent(`[Portfólio] ${assunto} — ${nome}`);
        const bodyEncoded = encodeURIComponent(bodyLines.join('\n'));
        mailtoLink.href = `mailto:pedrorochasouza22@gmail.com?subject=${subjectEncoded}&body=${bodyEncoded}`;
      }

      if (feedbackSummary) {
        feedbackSummary.textContent = `Obrigado, ${nome}. Seus dados foram validados com sucesso. Como este site é estático, clique no botão abaixo para abrir seu aplicativo de e-mail com a mensagem já preenchida para pedrorochasouza22@gmail.com.`;
      }

      if (feedback) {
        feedback.hidden = false;
        feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });

    contactForm.addEventListener('reset', () => {
      Object.values(fields).forEach((input) => setFieldError(input, ''));
      if (feedback) feedback.hidden = true;
    });

    if (resetButton) {
      resetButton.addEventListener('click', () => {
        contactForm.reset();
        if (fields.nome) fields.nome.focus();
      });
    }
  }
})();
