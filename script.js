(() => {
  const nav = document.querySelector(".main-nav");
  const languageButtons = [...document.querySelectorAll(".language-option")];
  let currentLanguage = "pt";
  let roundActive = false;
  let gameFinished = false;
  let roundWon = false;
  let score = 0;
  let mistakes = 0;
  let matchedPairs = 0;
  try {
    currentLanguage = localStorage.getItem("portfolio-language") === "en" ? "en" : "pt";
  } catch {}

  const applyLanguage = language => {
    currentLanguage = language;
    document.documentElement.lang = language === "pt" ? "pt-BR" : "en";

    document.querySelectorAll("[data-pt][data-en]").forEach(element => {
      element.textContent = element.dataset[language];
    });
    document.querySelectorAll("[data-pt-aria][data-en-aria]").forEach(element => {
      element.setAttribute("aria-label", element.dataset[`${language}Aria`]);
    });
    document.querySelectorAll("[data-pt-alt][data-en-alt]").forEach(element => {
      element.setAttribute("alt", element.dataset[`${language}Alt`]);
    });

    languageButtons.forEach(button => {
      const active = button.dataset.language === language;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    const gameButton = document.querySelector(".game-launch");
    if (gameButton) {
      gameButton.textContent = language === "pt"
        ? (roundActive ? "Jogo em andamento" : gameFinished ? "Vamos jogar novamente?" : "Vamos jogar?")
        : (roundActive ? "Game in progress" : gameFinished ? "Play again?" : "Let’s play?");
    }
    const gameResult = document.getElementById("game-result");
    if (gameResult && gameFinished) {
      if (!roundWon) renderGameResult();
      else gameResult.textContent = language === "pt"
        ? `Parabéns! Você encontrou todos os pares e fez ${score} pontos.`
        : `Great job! You found every pair and scored ${score} points.`;
    }

    const themeButton = document.querySelector(".theme-toggle");
    const isDark = document.body.classList.contains("dark-mode");
    themeButton.textContent = isDark ? "☀" : "☾";
    themeButton.setAttribute("aria-label", language === "pt"
      ? (isDark ? "Ativar tema claro" : "Ativar tema escuro")
      : (isDark ? "Switch to light theme" : "Switch to dark theme"));
    themeButton.title = themeButton.getAttribute("aria-label");
    document.title = language === "pt" ? "José Frota | Desenvolvedor Full Stack" : "José Frota | Full-Stack Developer";
    document.querySelector('meta[name="description"]').content = language === "pt"
      ? "Portfólio de José Frota, desenvolvedor Full Stack e fundador da OnBox, plataforma SaaS com mais de 60 usuários ativos em mais de 20 projetos."
      : "Portfolio of José Frota, Full-Stack Developer and founder of OnBox, a SaaS platform with 60+ active users across 20+ projects.";
    try {
      localStorage.setItem("portfolio-language", language);
    } catch {}
  };

  languageButtons.forEach(button => {
    button.addEventListener("click", () => applyLanguage(button.dataset.language));
  });
  applyLanguage(currentLanguage);

  const hero = document.querySelector(".hero");
  const heroCopy = hero.querySelector(".hero-copy");
  const aboutSection = document.querySelector(".about");
  const floatingTech = [...hero.querySelectorAll(".floating-tech")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gameOverDogUrl = new URL("./assets/dog.gif", import.meta.url).href;
  const siteAtmosphere = document.createElement("div");
  siteAtmosphere.className = "site-atmosphere";
  siteAtmosphere.setAttribute("aria-hidden", "true");
  [hero.querySelector(".hero-geometries"), hero.querySelector(".hero-art"), hero.querySelector(".hero-grid")].filter(Boolean).forEach(layer => siteAtmosphere.append(layer.cloneNode(true)));
  document.body.prepend(siteAtmosphere);
  const updateAtmosphere = () => document.body.classList.toggle("has-scrolled", window.scrollY > window.innerHeight * 0.85);
  window.addEventListener("scroll", updateAtmosphere, { passive: true });
  updateAtmosphere();
  const updateIntroDissolve = () => {
    const progress = Math.max(0, Math.min(1, (window.innerHeight - aboutSection.getBoundingClientRect().top) / window.innerHeight));
    heroCopy.style.opacity = String(1 - progress);
    heroCopy.style.transform = `translateY(${-progress * 28}px)`;
    heroCopy.style.filter = `blur(${progress * 5}px)`;
    if (progress > 0.015) {
      const hole = progress * 10;
      const edge = hole + 3;
      const tile = 8 + progress * 16;
      const mask = `radial-gradient(circle, transparent ${hole}px, #000 ${edge}px)`;
      heroCopy.style.maskImage = mask;
      heroCopy.style.webkitMaskImage = mask;
      heroCopy.style.maskSize = `${tile}px ${tile}px`;
      heroCopy.style.webkitMaskSize = `${tile}px ${tile}px`;
      heroCopy.style.maskRepeat = "repeat";
      heroCopy.style.webkitMaskRepeat = "repeat";
    } else {
      heroCopy.style.maskImage = "none";
      heroCopy.style.webkitMaskImage = "none";
    }
  };
  window.addEventListener("scroll", updateIntroDissolve, { passive: true });
  window.addEventListener("resize", updateIntroDissolve);
  updateIntroDissolve();

  const projectsSection = document.querySelector(".projects");
  const projectHaul = document.querySelector(".project-haul");
  const projectGrid = document.querySelector(".project-grid");
  const projectPuller = document.querySelector(".project-puller");
  const projectTrack = document.createElement("div");
  projectTrack.className = "project-track";
  const allProjectCards = [...projectGrid.querySelectorAll(".project-card")];
  projectGrid.classList.add("project-page");
  projectGrid.replaceChildren(...allProjectCards.slice(0, 4));
  projectGrid.before(projectTrack);
  projectTrack.append(projectGrid);
  const projectPages = [projectGrid];
  for (let offset = 4; offset < allProjectCards.length; offset += 4) {
    const page = document.createElement("div");
    page.className = "project-grid project-page";
    allProjectCards.slice(offset, offset + 4).forEach(card => page.append(card));
    projectTrack.append(page);
    projectPages.push(page);
  }
  allProjectCards.forEach(card => card.removeAttribute("data-more-project"));
  const projectCards = allProjectCards;
  const projectsControls = document.querySelector(".projects-controls");
  const projectsUp = document.querySelector(".projects-page-up");
  const projectsDown = document.querySelector(".projects-page-down");
  const projectPageCount = document.querySelector(".projects-page-count");
  const projectDialog = document.querySelector(".project-dialog");
  const projectDialogMedia = projectDialog.querySelector(".project-dialog-media");
  const projectDialogTitle = projectDialog.querySelector("#project-dialog-title");
  const projectDialogTags = projectDialog.querySelector(".project-dialog-tags");
  const projectDialogAccess = projectDialog.querySelector(".project-dialog-access");
  const projectDialogGithub = projectDialog.querySelector(".project-dialog-github");
  const projectDialogClose = projectDialog.querySelector(".project-dialog-close");
  const openProjectDetails = card => {
    const title = card.querySelector(".project-info h3");
    const description = card.querySelector(".project-info p");
    const preview = card.querySelector(".project-preview");
    const tags = card.querySelector(".tags");
    const links = [card.querySelector(".project-visit"), card.querySelector(".round-link")].filter(link => link?.matches("a"));
    const github = links.find(link => new URL(link.href, location.href).hostname === "github.com");
    const access = links.find(link => new URL(link.href, location.href).hostname !== "github.com");
    projectDialogTitle.textContent = title.textContent;
    if (title.dataset.pt) projectDialogTitle.dataset.pt = title.dataset.pt;
    else delete projectDialogTitle.dataset.pt;
    if (title.dataset.en) projectDialogTitle.dataset.en = title.dataset.en;
    else delete projectDialogTitle.dataset.en;
    const dialogDescription = description.cloneNode(true);
    dialogDescription.classList.add("project-dialog-description");
    projectDialog.querySelector(".project-dialog-description").replaceWith(dialogDescription);
    projectDialogMedia.replaceChildren(preview.cloneNode(true));
    projectDialogTags.replaceChildren(...[...(tags?.children || [])].map(tag => tag.cloneNode(true)));
    if (access) {
      projectDialogAccess.href = access.href;
      projectDialogAccess.target = access.target || "_self";
      projectDialogAccess.hidden = false;
      projectDialogAccess.querySelector("span").textContent = currentLanguage === "pt" ? "Acessar projeto" : "Access project";
    } else if (card.querySelector(".project-private")) {
      projectDialogAccess.href = "#contato";
      projectDialogAccess.target = "_self";
      projectDialogAccess.hidden = false;
      projectDialogAccess.querySelector("span").textContent = currentLanguage === "pt" ? "Fale sobre este projeto" : "Ask about this project";
    } else {
      projectDialogAccess.hidden = true;
    }
    projectDialogGithub.hidden = !github;
    if (github) projectDialogGithub.href = github.href;
    if (typeof projectDialog.showModal === "function") {
      try { projectDialog.showModal(); }
      catch { projectDialog.setAttribute("open", ""); }
    } else {
      projectDialog.setAttribute("open", "");
    }
  };
  projectCards.forEach(card => {
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-haspopup", "dialog");
    card.addEventListener("keydown", event => {
      if ((event.key === "Enter" || event.key === " ") && event.target === card) {
        event.preventDefault();
        openProjectDetails(card);
      }
    });
  });
  projectTrack.addEventListener("click", event => {
    const card = event.target instanceof Element ? event.target.closest(".project-card") : null;
    if (!card || !projectTrack.contains(card)) return;
    event.preventDefault();
    openProjectDetails(card);
  }, true);
  projectDialogClose.addEventListener("click", () => projectDialog.close());
  projectDialogAccess.addEventListener("click", () => {
    if (projectDialogAccess.getAttribute("href") === "#contato") projectDialog.close();
  });
  projectDialog.addEventListener("click", event => {
    if (event.target === projectDialog) projectDialog.close();
  });
  let activeProjectPage = 0;

  const setProjectPage = (pageIndex, introduceCards = true) => {
    activeProjectPage = Math.max(0, Math.min(projectPages.length - 1, pageIndex));
    projectPages.forEach((page, index) => {
      const active = index === activeProjectPage;
      page.classList.toggle("is-current", active);
      page.classList.toggle("is-before", index < activeProjectPage);
      page.classList.toggle("is-after", index > activeProjectPage);
      page.setAttribute("aria-hidden", String(!active));
      page.inert = !active;
      if (active && introduceCards) page.querySelectorAll(".project-card").forEach(card => card.classList.add("is-introduced"));
    });
    projectsUp.hidden = activeProjectPage === 0;
    projectsDown.hidden = activeProjectPage === projectPages.length - 1;
    projectPageCount.textContent = `${activeProjectPage + 1} / ${projectPages.length}`;
  };
  projectsUp.addEventListener("click", () => {
    setProjectPage(activeProjectPage - 1);
    projectsDown.focus();
  });
  projectsDown.addEventListener("click", () => {
    setProjectPage(activeProjectPage + 1);
    if (projectsDown.hidden) projectsUp.focus();
  });
  setProjectPage(0, false);

  if (!reduceMotion) {
    let projectMotionFrame = 0;
    projectCards.forEach(card => {
      card.classList.add("project-enter");
    });
    projectsControls.inert = true;
    const updateProjectMotion = () => {
      projectMotionFrame = 0;
      const sectionTop = window.scrollY + projectsSection.getBoundingClientRect().top;
      const progress = Math.min(1, Math.max(0, (window.scrollY + window.innerHeight - sectionTop) / window.innerHeight));
      const pullerWidth = projectPuller.getBoundingClientRect().width;
      const haulStart = window.innerWidth - pullerWidth * 0.6;
      const haulX = haulStart - progress * (window.innerWidth + pullerWidth * 0.4);
      projectHaul.style.transform = `translate3d(${haulX}px, 0, 0)`;
      projectPuller.style.opacity = String(Math.min(1, Math.max(0, (1 - progress) / 0.12)));
      if (progress >= 0.995) {
        projectPages[0].querySelectorAll(".project-card").forEach(card => card.classList.add("is-introduced"));
        projectsControls.classList.add("is-introduced");
        projectsControls.inert = false;
      } else {
        projectsControls.classList.remove("is-introduced");
        projectsControls.inert = true;
        if (activeProjectPage !== 0) setProjectPage(0);
      }
    };
    const requestProjectMotionUpdate = () => {
      if (!projectMotionFrame) projectMotionFrame = window.requestAnimationFrame(updateProjectMotion);
    };

    window.addEventListener("scroll", requestProjectMotionUpdate, { passive: true });
    window.addEventListener("resize", requestProjectMotionUpdate);
    updateProjectMotion();
  } else {
    projectHaul.style.transform = `translateX(-${projectPuller.offsetWidth}px)`;
    projectPuller.hidden = true;
    projectPages[0].querySelectorAll(".project-card").forEach(card => card.classList.add("is-introduced"));
    projectsControls.classList.add("is-introduced");
  }

  if (!reduceMotion) {
    hero.addEventListener("pointermove", event => {
      if (event.pointerType === "touch") return;
      const radius = 145;
      const heroRect = hero.getBoundingClientRect();

      floatingTech.forEach((symbol, index) => {
        const symbolRect = symbol.getBoundingClientRect();
        const centerX = symbolRect.left + symbolRect.width / 2;
        const centerY = symbolRect.top + symbolRect.height / 2;
        const dx = centerX - event.clientX;
        const dy = centerY - event.clientY;
        const distance = Math.hypot(dx, dy);

        if (distance >= radius) {
          symbol.style.setProperty("--repel-x", "0px");
          symbol.style.setProperty("--repel-y", "0px");
          return;
        }

        const angle = distance === 0 ? (index / floatingTech.length) * Math.PI * 2 : Math.atan2(dy, dx);
        const force = Math.min(100, (radius - distance) * 0.72);
        symbol.style.setProperty("--repel-x", `${Math.cos(angle) * force}px`);
        symbol.style.setProperty("--repel-y", `${Math.sin(angle) * force}px`);
      });
    });

    hero.addEventListener("pointerleave", () => {
      floatingTech.forEach(symbol => {
        symbol.style.setProperty("--repel-x", "0px");
        symbol.style.setProperty("--repel-y", "0px");
      });
    });
  }

  document.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
      button.classList.add("active");
      const category = button.dataset.filter;
      document.querySelectorAll(".tech-item").forEach(item => {
        item.classList.toggle("is-hidden", category !== "all" && item.dataset.category !== category);
      });
    });
  });

  const gameButton = document.querySelector(".game-launch");
  const gamePanel = document.querySelector(".memory-game");
  const gameBoard = document.querySelector(".memory-board");
  const gameResult = document.querySelector(".game-result");
  const techGrid = document.querySelector(".tech-grid");
  const filterRow = document.querySelector(".filter-row");
  const gameScore = document.getElementById("game-score");
  const gamePairs = document.getElementById("game-pairs");
  const gameMistakes = document.getElementById("game-mistakes");
  const gameSkills = [
    { id: "react", name: "React", icon: "react.svg" },
    { id: "next", name: "Next.js", icon: "nextjs.svg" },
    { id: "typescript", name: "TypeScript", icon: "typescript.svg" },
    { id: "node", name: "Node.js", icon: "nodejs.svg" },
    { id: "html", name: "HTML5", icon: "html5.svg" },
    { id: "postgresql", name: "PostgreSQL", icon: "postgresql.svg" },
    { id: "supabase", name: "Supabase", icon: "supabase.svg" },
    { id: "javascript", name: "JavaScript", icon: "javascript.svg" },
    { id: "css", name: "CSS3", icon: "css3.svg" },
    { id: "git", name: "Git", icon: "git.svg" },
  ];
  let firstCard = null;
  let boardLocked = false;

  function renderGameResult() {
    const pt = currentLanguage === "pt";
    if (roundWon) {
      gameResult.textContent = pt ? `Parabéns! Você encontrou todos os pares e fez ${score} pontos.` : `Great job! You found every pair and scored ${score} points.`;
      return;
    }
    gameResult.innerHTML = `<div class="game-over-content"><img class="game-over-dog" src="${gameOverDogUrl}" alt="${pt ? "Cachorro" : "Dog"}"><div class="game-over-message"><strong>${pt ? "Você perdeu" : "You lost"}</strong><span>${pt ? `Você encontrou ${matchedPairs} pares e fez ${score} pontos.` : `You found ${matchedPairs} pairs and scored ${score} points.`}</span><div class="game-over-actions"><button class="game-action game-retry" type="button">${pt ? "Jogar novamente" : "Play again"}</button><button class="game-action game-back" type="button">${pt ? "Voltar para habilidades" : "Back to skills"}</button></div></div></div>`;
    gameResult.querySelector(".game-retry").addEventListener("click", startGame);
    gameResult.querySelector(".game-back").addEventListener("click", () => {
      gameResult.hidden = true;
      techGrid.hidden = false;
      filterRow.hidden = false;
      document.querySelector('[data-filter="all"]').click();
    });
  }

  const renderGameScore = () => {
    gameScore.textContent = String(score);
    gamePairs.textContent = `${matchedPairs} / 10`;
    gameMistakes.textContent = `${mistakes} / 10`;
  };

  const endGame = won => {
    roundActive = false;
    gameFinished = true;
    roundWon = won;
    boardLocked = true;
    gamePanel.hidden = true;
    techGrid.hidden = false;
    filterRow.hidden = false;
    gameButton.disabled = false;
    gameButton.textContent = currentLanguage === "pt" ? "Vamos jogar novamente?" : "Play again?";
    gameResult.hidden = false;
    renderGameResult();
    gameButton.focus();
  };

  const revealCard = card => {
    card.classList.add("is-flipped");
    card.setAttribute("aria-label", card.dataset.name);
  };

  const hideCard = card => {
    card.classList.remove("is-flipped");
    card.setAttribute("aria-label", currentLanguage === "pt" ? "Carta virada para baixo" : "Face-down card");
  };

  const selectCard = card => {
    if (!roundActive || boardLocked || card.classList.contains("is-flipped") || card.classList.contains("is-matched")) return;
    revealCard(card);
    if (!firstCard) {
      firstCard = card;
      return;
    }

    if (firstCard.dataset.skill === card.dataset.skill) {
      firstCard.classList.add("is-matched");
      card.classList.add("is-matched");
      firstCard.setAttribute("aria-label", `${firstCard.dataset.name}, ${currentLanguage === "pt" ? "par encontrado" : "pair matched"}`);
      card.setAttribute("aria-label", `${card.dataset.name}, ${currentLanguage === "pt" ? "par encontrado" : "pair matched"}`);
      firstCard = null;
      matchedPairs += 1;
      score += 10;
      renderGameScore();
      if (matchedPairs === 10) endGame(true);
      return;
    }

    mistakes += 1;
    renderGameScore();
    boardLocked = true;
    const previousCard = firstCard;
    firstCard = null;
    if (mistakes === 10) {
      endGame(false);
      return;
    }
    window.setTimeout(() => {
      hideCard(previousCard);
      hideCard(card);
      boardLocked = false;
    }, 750);
  };

  const shuffle = cards => {
    for (let index = cards.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [cards[index], cards[swapIndex]] = [cards[swapIndex], cards[index]];
    }
    return cards;
  };

  const startGame = () => {
    score = 0;
    mistakes = 0;
    matchedPairs = 0;
    firstCard = null;
    boardLocked = false;
    roundActive = true;
    gameFinished = false;
    gameResult.hidden = true;
    gameResult.textContent = "";
    document.querySelector('[data-filter="all"]').click();
    gameBoard.replaceChildren();
    const deck = shuffle([...gameSkills, ...gameSkills].map(skill => ({ ...skill })));
    deck.forEach(skill => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "memory-card";
      card.dataset.skill = skill.id;
      card.dataset.name = skill.name;
      card.setAttribute("aria-label", currentLanguage === "pt" ? "Carta virada para baixo" : "Face-down card");
      card.innerHTML = `<span class="memory-card-back" aria-hidden="true">?</span><span class="memory-card-face" aria-hidden="true"><img src="assets/tech-icons/${skill.icon}" alt=""><b>${skill.name}</b></span>`;
      card.addEventListener("click", () => selectCard(card));
      gameBoard.append(card);
    });
    renderGameScore();
    techGrid.hidden = true;
    filterRow.hidden = true;
    gamePanel.hidden = false;
    gameButton.disabled = true;
    gameButton.textContent = currentLanguage === "pt" ? "Jogo em andamento" : "Game in progress";
    gameBoard.querySelector(".memory-card")?.focus();
  };

  gameButton.addEventListener("click", startGame);

  const themeButton = document.querySelector(".theme-toggle");
  themeButton.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const dark = document.body.classList.contains("dark-mode");
    themeButton.textContent = dark ? "☀" : "☾";
    themeButton.setAttribute("aria-label", currentLanguage === "pt"
      ? (dark ? "Ativar tema claro" : "Ativar tema escuro")
      : (dark ? "Switch to light theme" : "Switch to dark theme"));
    themeButton.title = themeButton.getAttribute("aria-label");
  });

  const revealTargets = document.querySelectorAll(".about, .project-card, .tech-item, .contact");
  revealTargets.forEach(item => item.classList.add("reveal"));

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(item => observer.observe(item));
  } else {
    revealTargets.forEach(item => item.classList.add("visible"));
  }

  const journeySection = document.querySelector(".journey");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const journeyObserver = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      journeySection.classList.add("is-entered");
      journeyObserver.disconnect();
    }, { threshold: 0.16 });
    journeyObserver.observe(journeySection);
  } else {
    journeySection.classList.add("is-entered");
  }

  const sections = [...document.querySelectorAll("main section[id]")];
  const navLinks = [...nav.querySelectorAll("a")];
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
        nav.closest(".site-sidebar").classList.toggle("on-dark-section", entry.target.classList.contains("section-dark"));
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(section => sectionObserver.observe(section));
  }

  // Âncoras internas: o hero é sticky, então o salto padrão para #inicio
  // pousa na seção Sobre. Rolamos manualmente para a posição real.
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const id = link.getAttribute("href").slice(1);
      const target = id && document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      const top = id === "inicio"
        ? 0
        : target.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
      history.pushState(null, "", `#${id}`);
    });
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
