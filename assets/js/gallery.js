/**
 * Interactive Project Showcase, Gallery & Lightbox System
 * Handles category filters, card spotlight glow, in-card carousels,
 * interactive project spotlight modal, and fullscreen lightbox viewer.
 */

document.addEventListener('DOMContentLoaded', () => {

  const projectCards = Array.from(document.querySelectorAll('#projectsGrid .project-card'));
  const filterButtons = document.querySelectorAll('.project-filter-btn');
  const projectCountLabel = document.getElementById('projectCountLabel');
  let activeFilter = 'all';

  // ─── Cursor Spotlight Glow on Project Cards ──────────────────────
  if (window.matchMedia('(min-width: 768px)').matches) {
    projectCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      }, { passive: true });
    });
  }

  // ─── Category Filter Bar ─────────────────────────────────────────
  function applyProjectFilter(filter) {
    activeFilter = filter;
    let visibleCount = 0;

    projectCards.forEach(card => {
      const matches = filter === 'all' || card.dataset.category === filter;
      if (matches) {
        visibleCount++;
        card.classList.remove('hidden', 'is-filtering-out');
      } else {
        card.classList.add('is-filtering-out');
        setTimeout(() => {
          if (activeFilter !== 'all' && card.dataset.category !== activeFilter) {
            card.classList.add('hidden');
          }
        }, 180);
      }
    });

    if (projectCountLabel) {
      projectCountLabel.textContent = `Showing ${visibleCount} of ${projectCards.length} projects`;
    }
  }

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyProjectFilter(btn.dataset.filter || 'all');
    });
  });

  // ─── In-card Gallery Carousels ───────────────────────────────────
  const galleries = document.querySelectorAll('.project-gallery');

  galleries.forEach(gallery => {
    const track = gallery.querySelector('.gallery-track');
    const slides = gallery.querySelectorAll('.gallery-slide');
    const prevBtn = gallery.querySelector('.gallery-prev');
    const nextBtn = gallery.querySelector('.gallery-next');
    const dots = gallery.querySelectorAll('.gallery-dot');
    const counter = gallery.querySelector('.gallery-counter');
    const totalSlides = slides.length;
    let currentIndex = 0;

    if (totalSlides <= 1) {
      if (prevBtn) prevBtn.style.display = 'none';
      if (nextBtn) nextBtn.style.display = 'none';
      return;
    }

    function goToSlide(index) {
      if (index < 0) index = totalSlides - 1;
      if (index >= totalSlides) index = 0;
      currentIndex = index;

      const offset = -(100 / totalSlides) * currentIndex;
      track.style.transform = `translateX(${offset}%)`;

      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentIndex);
      });

      if (counter) {
        counter.textContent = `${currentIndex + 1} / ${totalSlides}`;
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        goToSlide(currentIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        goToSlide(currentIndex + 1);
      });
    }

    dots.forEach(dot => {
      dot.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        goToSlide(parseInt(dot.dataset.index, 10));
      });
    });

    let touchStartX = 0;
    gallery.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    gallery.addEventListener('touchend', (e) => {
      const diff = touchStartX - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 50) {
        goToSlide(diff > 0 ? currentIndex + 1 : currentIndex - 1);
      }
    }, { passive: true });

    let autoTimer = setInterval(() => goToSlide(currentIndex + 1), 5000);
    const parentCard = gallery.closest('.project-card');
    if (parentCard) {
      parentCard.addEventListener('mouseenter', () => clearInterval(autoTimer));
      parentCard.addEventListener('mouseleave', () => {
        autoTimer = setInterval(() => goToSlide(currentIndex + 1), 5000);
      });
    }
  });

  // ─── Interactive Project Spotlight Modal ─────────────────────────
  const modal = document.getElementById('projectModal');
  const modalBackdrop = document.getElementById('projectModalBackdrop');
  const modalClose = document.getElementById('projectModalClose');
  const modalImg = document.getElementById('projectModalImg');
  const modalImgPrev = document.getElementById('projectModalImgPrev');
  const modalImgNext = document.getElementById('projectModalImgNext');
  const modalImgCounter = document.getElementById('projectModalImgCounter');
  const modalThumbs = document.getElementById('projectModalThumbs');
  const modalZoomBtn = document.getElementById('projectModalZoom');
  const modalCategory = document.getElementById('projectModalCategory');
  const modalTitle = document.getElementById('projectModalTitle');
  const modalDesc = document.getElementById('projectModalDesc');
  const modalHighlights = document.getElementById('projectModalHighlights');
  const modalTags = document.getElementById('projectModalTags');
  const modalVisitBtn = document.getElementById('projectModalVisit');
  const modalPrevProj = document.getElementById('projectModalPrevProj');
  const modalNextProj = document.getElementById('projectModalNextProj');
  const modalProjCounter = document.getElementById('projectModalProjCounter');

  let currentModalCard = null;
  let modalSlides = [];
  let modalSlideIdx = 0;

  function getVisibleCards() {
    return projectCards.filter(card => !card.classList.contains('hidden'));
  }

  function renderModalImage(index) {
    if (!modalSlides.length) return;
    if (index < 0) index = modalSlides.length - 1;
    if (index >= modalSlides.length) index = 0;
    modalSlideIdx = index;

    modalImg.src = modalSlides[index].src;
    modalImg.alt = modalSlides[index].alt;

    if (modalImgCounter) {
      modalImgCounter.textContent = `${index + 1} / ${modalSlides.length}`;
    }

    const multi = modalSlides.length > 1;
    if (modalImgPrev) modalImgPrev.style.display = multi ? '' : 'none';
    if (modalImgNext) modalImgNext.style.display = multi ? '' : 'none';
    if (modalImgCounter) modalImgCounter.style.display = multi ? '' : 'none';

    if (modalThumbs) {
      modalThumbs.innerHTML = '';
      if (multi) {
        modalThumbs.style.display = 'flex';
        modalSlides.forEach((slide, i) => {
          const thumb = document.createElement('button');
          thumb.type = 'button';
          thumb.className = `w-14 h-10 rounded-md overflow-hidden border-2 transition-all ${i === index ? 'border-amber-300 opacity-100 scale-105' : 'border-transparent opacity-55 hover:opacity-90'}`;
          thumb.innerHTML = `<img src="${slide.src}" alt="${slide.alt}" class="w-full h-full object-cover">`;
          thumb.addEventListener('click', () => renderModalImage(i));
          modalThumbs.appendChild(thumb);
        });
      } else {
        modalThumbs.style.display = 'none';
      }
    }
  }

  function openProjectModal(card) {
    if (!modal || !card) return;
    currentModalCard = card;

    const visibleCards = getVisibleCards();
    const cardPos = visibleCards.indexOf(card);

    modalSlides = Array.from(card.querySelectorAll('.gallery-slide')).map(slide => ({
      src: slide.dataset.lightboxSrc,
      alt: slide.querySelector('img')?.alt || ''
    })).filter(s => s.src);

    modalCategory.textContent = card.dataset.subtitle || '';
    modalTitle.textContent = card.dataset.title || '';
    modalDesc.textContent = card.dataset.description || '';

    // Highlights
    if (modalHighlights) {
      modalHighlights.innerHTML = '';
      const items = (card.dataset.highlights || '').split('|').filter(Boolean);
      items.forEach(text => {
        const li = document.createElement('li');
        li.className = 'flex items-start gap-2.5 text-sm text-slate-300';
        li.innerHTML = `<span class="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-300 flex-shrink-0"></span><span>${text}</span>`;
        modalHighlights.appendChild(li);
      });
    }

    // Tech stack tags
    if (modalTags) {
      modalTags.innerHTML = '';
      card.querySelectorAll('.mt-3 span').forEach(tagEl => {
        const span = document.createElement('span');
        span.className = 'text-xs text-slate-200 bg-slate-800/90 border border-slate-700/60 px-2.5 py-1 rounded-md';
        span.textContent = tagEl.textContent;
        modalTags.appendChild(span);
      });
    }

    // External link
    const link = card.dataset.link;
    if (modalVisitBtn) {
      if (link) {
        modalVisitBtn.href = link;
        modalVisitBtn.classList.remove('hidden');
      } else {
        modalVisitBtn.classList.add('hidden');
      }
    }

    if (modalProjCounter) {
      modalProjCounter.textContent = `Project ${cardPos + 1} of ${visibleCards.length}`;
    }

    renderModalImage(0);

    modal.classList.remove('hidden');
    modal.classList.add('modal-entering');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        modal.classList.remove('modal-entering');
        modal.classList.add('modal-visible');
      });
    });
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    if (!modal || modal.classList.contains('hidden')) return;
    modal.classList.remove('modal-visible');
    modal.classList.add('modal-entering');
    setTimeout(() => {
      modal.classList.add('hidden');
      modal.classList.remove('modal-entering');
      if (lightbox.classList.contains('hidden')) {
        document.body.style.overflow = '';
      }
    }, 220);
  }

  function stepModalProject(delta) {
    const visibleCards = getVisibleCards();
    if (!visibleCards.length) return;
    const idx = visibleCards.indexOf(currentModalCard);
    const nextIdx = (idx + delta + visibleCards.length) % visibleCards.length;
    openProjectModal(visibleCards[nextIdx]);
  }

  if (modal) {
    modalClose?.addEventListener('click', closeProjectModal);
    modalBackdrop?.addEventListener('click', closeProjectModal);
    modalImgPrev?.addEventListener('click', () => renderModalImage(modalSlideIdx - 1));
    modalImgNext?.addEventListener('click', () => renderModalImage(modalSlideIdx + 1));
    modalPrevProj?.addEventListener('click', () => stepModalProject(-1));
    modalNextProj?.addEventListener('click', () => stepModalProject(1));
    modalZoomBtn?.addEventListener('click', () => {
      if (modalSlides[modalSlideIdx]) {
        openLightbox(modalSlides[modalSlideIdx].src);
      }
    });
    modalImg?.addEventListener('click', () => {
      if (modalSlides[modalSlideIdx]) {
        openLightbox(modalSlides[modalSlideIdx].src);
      }
    });
  }

  // ─── Fullscreen Lightbox ─────────────────────────────────────────
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxThumbs = document.getElementById('lightboxThumbs');

  let allImages = [];
  let currentLightboxIndex = 0;

  document.querySelectorAll('.gallery-slide').forEach(slide => {
    const src = slide.dataset.lightboxSrc;
    const alt = slide.querySelector('img')?.alt || '';
    if (src) {
      allImages.push({ src, alt });
    }
  });

  function openLightbox(imageSrc) {
    currentLightboxIndex = allImages.findIndex(img => img.src === imageSrc);
    if (currentLightboxIndex === -1) currentLightboxIndex = 0;

    showLightboxImage(currentLightboxIndex, false);
    lightbox.classList.remove('hidden');
    lightbox.classList.add('lightbox-entering');

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        lightbox.classList.remove('lightbox-entering');
        lightbox.classList.add('lightbox-visible');
      });
    });

    document.body.style.overflow = 'hidden';

    if (allImages.length <= 1) {
      lightboxPrev.style.display = 'none';
      lightboxNext.style.display = 'none';
    } else {
      lightboxPrev.style.display = '';
      lightboxNext.style.display = '';
    }

    buildThumbnails();
  }

  function closeLightbox() {
    lightbox.classList.remove('lightbox-visible');
    lightbox.classList.add('lightbox-entering');

    setTimeout(() => {
      lightbox.classList.add('hidden');
      lightbox.classList.remove('lightbox-entering');
      if (!modal || modal.classList.contains('hidden')) {
        document.body.style.overflow = '';
      }
    }, 300);
  }

  function showLightboxImage(index, animate = true) {
    if (index < 0) index = allImages.length - 1;
    if (index >= allImages.length) index = 0;
    currentLightboxIndex = index;

    if (animate) {
      lightboxImg.classList.add('switching');
      setTimeout(() => {
        lightboxImg.src = allImages[index].src;
        lightboxImg.alt = allImages[index].alt;
        lightboxImg.classList.remove('switching');
      }, 200);
    } else {
      lightboxImg.src = allImages[index].src;
      lightboxImg.alt = allImages[index].alt;
    }

    lightboxCounter.textContent = `${index + 1} / ${allImages.length}`;

    lightboxThumbs.querySelectorAll('.lightbox-thumb').forEach((thumb, i) => {
      thumb.classList.toggle('active', i === index);
    });
  }

  function buildThumbnails() {
    lightboxThumbs.innerHTML = '';
    if (allImages.length <= 1) {
      lightboxThumbs.style.display = 'none';
      return;
    }
    lightboxThumbs.style.display = '';

    allImages.forEach((img, i) => {
      const thumb = document.createElement('img');
      thumb.src = img.src;
      thumb.alt = img.alt;
      thumb.className = 'lightbox-thumb' + (i === currentLightboxIndex ? ' active' : '');
      thumb.addEventListener('click', () => showLightboxImage(i));
      lightboxThumbs.appendChild(thumb);
    });
  }

  // ─── Event Listeners ─────────────────────────────────────────────
  document.querySelectorAll('.gallery-slide').forEach(slide => {
    slide.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const src = slide.dataset.lightboxSrc;
      if (src) openLightbox(src);
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxBackdrop.addEventListener('click', closeLightbox);

  lightboxPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    showLightboxImage(currentLightboxIndex - 1);
  });

  lightboxNext.addEventListener('click', (e) => {
    e.stopPropagation();
    showLightboxImage(currentLightboxIndex + 1);
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('hidden')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showLightboxImage(currentLightboxIndex - 1);
      if (e.key === 'ArrowRight') showLightboxImage(currentLightboxIndex + 1);
      return;
    }

    if (modal && !modal.classList.contains('hidden')) {
      if (e.key === 'Escape') closeProjectModal();
      if (e.key === 'ArrowLeft') stepModalProject(-1);
      if (e.key === 'ArrowRight') stepModalProject(1);
    }
  });

  let lbTouchStartX = 0;
  lightbox.addEventListener('touchstart', (e) => {
    lbTouchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    const diff = lbTouchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 60) {
      showLightboxImage(diff > 0 ? currentLightboxIndex + 1 : currentLightboxIndex - 1);
    }
  }, { passive: true });

  document.querySelectorAll('.project-ext-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  });

  // Card body click opens the interactive project spotlight modal
  projectCards.forEach(card => {
    card.addEventListener('click', (e) => {
      const clickedElement = e.target;
      const isControl = clickedElement.closest('.gallery-prev, .gallery-next, .gallery-dot, .gallery-slide, .project-ext-link');
      if (isControl) return;
      openProjectModal(card);
    });
  });

});
