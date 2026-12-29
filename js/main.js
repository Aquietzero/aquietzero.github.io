;(function () {
  'use strict'

  /* ========================================================================
     0. Viewport & Scroll-Lock Helpers + Mobile Navigation Drawer
     ======================================================================== */
  var mobileMenuToggle = document.getElementById('mobile-menu-toggle')
  var mobileNav = document.getElementById('mobile-nav')
  var mobileNavBackdrop = document.getElementById('mobile-nav-backdrop')
  var tocTrigger = document.getElementById('toc-trigger')
  var tocDrawer = document.getElementById('toc-drawer')
  var tocBackdrop = document.getElementById('toc-backdrop')
  var tocList = document.getElementById('toc-list')
  var searchModal = document.getElementById('search-modal')
  var lightbox = document.getElementById('lightbox')

  function isMobileViewport() {
    return window.innerWidth <= 680
  }

  function syncScrollLock() {
    var navOpen = Boolean(mobileNav && mobileNav.classList.contains('is-open'))
    var tocOpenMobile = Boolean(tocDrawer && tocDrawer.classList.contains('is-open') && isMobileViewport())
    var searchOpen = Boolean(searchModal && searchModal.classList.contains('is-open'))
    var lbOpen = Boolean(lightbox && lightbox.classList.contains('is-open'))
    document.documentElement.classList.toggle('is-scroll-locked', navOpen || tocOpenMobile || searchOpen || lbOpen)
  }

  function closeMobileNav() {
    if (!mobileNav) return
    mobileNav.classList.remove('is-open')
    mobileNav.setAttribute('aria-hidden', 'true')
    if (mobileNavBackdrop) {
      mobileNavBackdrop.classList.remove('is-open')
      mobileNavBackdrop.setAttribute('aria-hidden', 'true')
    }
    if (mobileMenuToggle) mobileMenuToggle.setAttribute('aria-expanded', 'false')
    syncScrollLock()
  }

  function openMobileNav() {
    if (!mobileNav) return
    if (tocDrawer && tocDrawer.classList.contains('is-open') && isMobileViewport()) closeToc()
    mobileNav.classList.add('is-open')
    mobileNav.setAttribute('aria-hidden', 'false')
    if (mobileNavBackdrop) {
      mobileNavBackdrop.classList.add('is-open')
      mobileNavBackdrop.setAttribute('aria-hidden', 'false')
    }
    if (mobileMenuToggle) mobileMenuToggle.setAttribute('aria-expanded', 'true')
    syncScrollLock()
  }

  if (mobileMenuToggle && mobileNav) {
    mobileMenuToggle.addEventListener('click', function () {
      if (mobileNav.classList.contains('is-open')) closeMobileNav()
      else openMobileNav()
    })
    document.querySelectorAll('[data-close-mobile-nav]').forEach(function (el) {
      el.addEventListener('click', closeMobileNav)
    })
    mobileNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeMobileNav)
    })
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileNav.classList.contains('is-open')) closeMobileNav()
    })
  }

  window.addEventListener('resize', function () {
    if (!isMobileViewport() && mobileNav && mobileNav.classList.contains('is-open')) {
      closeMobileNav()
    } else {
      syncScrollLock()
    }
  })

  /* ========================================================================
     0b. Desktop More Menu Popover (Categories & Tags)
     ======================================================================== */
  var navMoreWrap = document.getElementById('nav-more-wrap')
  var navMoreToggle = document.getElementById('nav-more-toggle')
  var navMoreMenu = document.getElementById('nav-more-menu')

  function closeNavMore() {
    if (!navMoreMenu) return
    navMoreMenu.classList.remove('is-open')
    navMoreMenu.setAttribute('aria-hidden', 'true')
    if (navMoreToggle) navMoreToggle.setAttribute('aria-expanded', 'false')
  }

  function openNavMore() {
    if (!navMoreMenu) return
    navMoreMenu.classList.add('is-open')
    navMoreMenu.setAttribute('aria-hidden', 'false')
    if (navMoreToggle) navMoreToggle.setAttribute('aria-expanded', 'true')
  }

  if (navMoreToggle && navMoreMenu) {
    navMoreToggle.addEventListener('click', function (e) {
      e.stopPropagation()
      if (navMoreMenu.classList.contains('is-open')) closeNavMore()
      else openNavMore()
    })
    document.addEventListener('click', function (e) {
      if (navMoreMenu.classList.contains('is-open') && navMoreWrap && !navMoreWrap.contains(e.target)) {
        closeNavMore()
      }
    })
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navMoreMenu.classList.contains('is-open')) closeNavMore()
    })
  }

  /* ========================================================================
     0c. Unified Sliding Ink Bar & Tactile Press Effect for Tab Menus
     ======================================================================== */
  function initSlidingTabBar(container, itemSelector, bottomOffset) {
    if (!container) return
    var items = Array.from(container.querySelectorAll(itemSelector))
    if (!items.length) return

    var bar = document.createElement('span')
    bar.className = 'tab-ink-bar'
    bar.setAttribute('aria-hidden', 'true')
    container.appendChild(bar)

    var isVisible = false
    var hoveredItem = null
    var hoverTimer = null
    var leaveTimer = null
    var isNavigating = false
    var HOVER_DWELL_MS = 120
    var LEAVE_DELAY_MS = 100

    function clearTimers() {
      if (hoverTimer) { clearTimeout(hoverTimer); hoverTimer = null }
      if (leaveTimer) { clearTimeout(leaveTimer); leaveTimer = null }
    }

    function getActiveItem() {
      return container.querySelector(itemSelector + '.is-active')
    }

    function moveBarTo(el, instant) {
      if (!el || el.offsetWidth === 0) {
        bar.style.opacity = '0'
        isVisible = false
        return
      }
      var x = el.offsetLeft
      var y = el.offsetTop + el.offsetHeight - bottomOffset
      var w = el.offsetWidth

      if (instant) {
        bar.classList.remove('is-ready')
        bar.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0)'
        bar.style.width = w + 'px'
        bar.style.opacity = '1'
        void bar.offsetWidth
        bar.classList.add('is-ready')
        isVisible = true
        return
      }

      if (!isVisible) {
        bar.classList.remove('is-ready')
        bar.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0)'
        bar.style.width = w + 'px'
        void bar.offsetWidth
        bar.classList.add('is-ready')
        bar.style.opacity = '1'
        isVisible = true
        return
      }

      bar.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0)'
      bar.style.width = w + 'px'
      bar.style.opacity = '1'
      isVisible = true
    }

    function syncToActive(instant) {
      var active = getActiveItem()
      if (active) {
        moveBarTo(active, instant)
      } else {
        bar.style.opacity = '0'
        isVisible = false
      }
    }

    items.forEach(function (item) {
      var isRouteLink = item.tagName === 'A'

      item.addEventListener('mouseenter', function () {
        if (isNavigating) return
        clearTimers()
        hoverTimer = setTimeout(function () {
          hoverTimer = null
          hoveredItem = item
          moveBarTo(item, false)
        }, HOVER_DWELL_MS)
      })
      item.addEventListener('mouseleave', function () {
        if (hoverTimer) {
          clearTimeout(hoverTimer)
          hoverTimer = null
        }
      })
      item.addEventListener('focus', function () {
        if (isNavigating) return
        clearTimers()
        hoveredItem = item
        moveBarTo(item, false)
      })
      item.addEventListener('click', function () {
        clearTimers()
        if (isRouteLink) {
          // Route navigation: freeze bar in place instead of snapping back to the old active link before unload
          isNavigating = true
          return
        }
        // Same-page tab switch: wait a frame so tab click handlers finish updating .is-active
        requestAnimationFrame(function () {
          var nextActive = getActiveItem() || item
          hoveredItem = nextActive
          moveBarTo(nextActive, false)
        })
      })
    })

    container.addEventListener('mouseleave', function () {
      if (isNavigating) return
      clearTimers()
      leaveTimer = setTimeout(function () {
        leaveTimer = null
        hoveredItem = null
        syncToActive(false)
      }, LEAVE_DELAY_MS)
    })

    container.addEventListener('focusout', function (e) {
      if (isNavigating) return
      if (!container.contains(e.relatedTarget)) {
        clearTimers()
        hoveredItem = null
        syncToActive(false)
      }
    })

    window.addEventListener('resize', function () {
      var target = hoveredItem || getActiveItem()
      if (target) moveBarTo(target, true)
    })

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        var target = hoveredItem || getActiveItem()
        if (target) moveBarTo(target, true)
      })
    }

    // Position the JS bar identically on top of the SSR underline before hiding the SSR fallback
    syncToActive(true)
    container.classList.add('has-ink-bar')
    requestAnimationFrame(function () {
      bar.classList.add('is-ready')
    })
  }

  document.querySelectorAll('.nav-links').forEach(function (el) {
    initSlidingTabBar(el, '.nav-link', 1.5)
  })
  document.querySelectorAll('.archive-filter-bar').forEach(function (el) {
    initSlidingTabBar(el, '.filter-tab', 1.5)
  })

  /* ========================================================================
     1. Theme Toggle (White Gallery ↔ Nocturne)
     ======================================================================== */
  var themeToggle = document.getElementById('theme-toggle')
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark'
      if (isDark) {
        document.documentElement.removeAttribute('data-theme')
        try { localStorage.setItem('ns-theme', 'light') } catch (e) {}
      } else {
        document.documentElement.setAttribute('data-theme', 'dark')
        try { localStorage.setItem('ns-theme', 'dark') } catch (e) {}
      }
    })
  }

  /* ========================================================================
     2. Reading Progress Bar & Back-to-Top
     ======================================================================== */
  var progressBar = document.getElementById('reading-progress')
  var backToTop = document.getElementById('back-to-top')
  var b2tPct = document.getElementById('b2t-pct')

  function updateScrollUI() {
    var scrollTop = window.scrollY || document.documentElement.scrollTop
    var docHeight = document.documentElement.scrollHeight - window.innerHeight
    var pct = docHeight > 0 ? Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100))) : 0

    if (progressBar) {
      progressBar.style.width = pct + '%'
    }
    if (backToTop) {
      var isPost = document.body.classList.contains('page-post')
      backToTop.classList.toggle('is-visible', isPost ? scrollTop > 40 : scrollTop > 320)
      if (b2tPct) b2tPct.textContent = pct + '%'
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true })
  updateScrollUI()

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    })
  }

  /* ========================================================================
     3. Bottom-Left Non-Blocking TOC Panel (Desktop) / Bottom Sheet (Mobile) + Scroll-Spy
     ======================================================================== */
  if (tocTrigger) {
    document.body.classList.add('has-toc-fab')
  }

  function closeToc() {
    if (!tocDrawer) return
    tocDrawer.classList.remove('is-open')
    tocDrawer.setAttribute('aria-hidden', 'true')
    if (tocBackdrop) {
      tocBackdrop.classList.remove('is-open')
      tocBackdrop.setAttribute('aria-hidden', 'true')
    }
    if (tocTrigger) tocTrigger.setAttribute('aria-expanded', 'false')
    syncScrollLock()
  }

  function openToc() {
    if (!tocDrawer) return
    if (mobileNav && mobileNav.classList.contains('is-open')) closeMobileNav()
    tocDrawer.classList.add('is-open')
    tocDrawer.setAttribute('aria-hidden', 'false')
    if (tocBackdrop) {
      tocBackdrop.classList.add('is-open')
      tocBackdrop.setAttribute('aria-hidden', 'false')
    }
    if (tocTrigger) tocTrigger.setAttribute('aria-expanded', 'true')
    syncScrollLock()

    if (tocList) {
      var activeLink = tocList.querySelector('a.is-active')
      if (activeLink && activeLink.scrollIntoView) {
        setTimeout(function () {
          activeLink.scrollIntoView({ block: 'nearest' })
        }, 60)
      }
    }
  }

  if (tocTrigger && tocDrawer) {
    tocTrigger.addEventListener('click', function () {
      if (tocDrawer.classList.contains('is-open')) closeToc()
      else openToc()
    })
    document.querySelectorAll('[data-close-toc]').forEach(function (el) {
      el.addEventListener('click', closeToc)
    })
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && tocDrawer.classList.contains('is-open')) closeToc()
    })
  }

  if (tocList) {
    var tocLinks = Array.from(tocList.querySelectorAll('a[href^="#"]'))
    tocLinks.forEach(function (a) {
      a.addEventListener('click', function () {
        // On wide screens keep TOC open for uninterrupted reading; auto-close on narrow screens
        if (window.innerWidth < 1220) closeToc()
      })
    })

    var headings = tocLinks
      .map(function (a) {
        var id = decodeURIComponent(a.getAttribute('href').slice(1))
        return { link: a, el: document.getElementById(id) }
      })
      .filter(function (item) { return Boolean(item.el) })

    function syncActiveHeading() {
      if (!headings.length) return
      var offset = 120
      var active = headings[0]
      for (var i = 0; i < headings.length; i++) {
        var rect = headings[i].el.getBoundingClientRect()
        if (rect.top <= offset) {
          active = headings[i]
        } else {
          break
        }
      }
      tocLinks.forEach(function (a) { a.classList.remove('is-active') })
      if (active) active.link.classList.add('is-active')
    }

    window.addEventListener('scroll', syncActiveHeading, { passive: true })
    syncActiveHeading()
  }

  /* ========================================================================
     4. Code Block One-Click Copy
     ======================================================================== */
  document.querySelectorAll('.code-copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var block = btn.closest('.code-block')
      var codeEl = block && block.querySelector('pre code')
      if (!codeEl) return
      var text = codeEl.innerText
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          btn.textContent = 'Copied'
          btn.classList.add('is-copied')
          setTimeout(function () {
            btn.textContent = 'Copy'
            btn.classList.remove('is-copied')
          }, 1600)
        })
      }
    })
  })

  /* ========================================================================
     5. Image Lightbox (Prose & Gallery with ← / → & Touch Swipe Navigation)
     ======================================================================== */
  var lightboxImg = document.getElementById('lightbox-img')
  var lightboxCaption = document.getElementById('lightbox-caption')
  var lightboxLink = document.getElementById('lightbox-link')
  var lightboxPrev = document.getElementById('lightbox-prev')
  var lightboxNext = document.getElementById('lightbox-next')
  var lightboxClose = document.getElementById('lightbox-close')
  var lbItems = []
  var lbIndex = 0

  if (lightbox && lightboxImg) {
    function renderLightboxAt(idx) {
      if (!lbItems.length) return
      lbIndex = (idx + lbItems.length) % lbItems.length
      var item = lbItems[lbIndex]
      lightboxImg.src = item.src
      lightboxImg.alt = item.alt || ''
      if (lightboxCaption) {
        var prefix = lbItems.length > 1 ? '[' + (lbIndex + 1) + '/' + lbItems.length + '] ' : ''
        lightboxCaption.textContent = item.caption ? prefix + item.caption : (lbItems.length > 1 ? (lbIndex + 1) + ' / ' + lbItems.length : '')
      }
      if (lightboxLink) {
        if (item.postUrl) {
          lightboxLink.href = item.postUrl
          lightboxLink.textContent = item.linkLabel || '阅读原文 →'
          if (item.external) {
            lightboxLink.setAttribute('target', '_blank')
            lightboxLink.setAttribute('rel', 'noopener noreferrer')
          } else {
            lightboxLink.removeAttribute('target')
            lightboxLink.removeAttribute('rel')
          }
          lightboxLink.classList.add('is-visible')
        } else {
          lightboxLink.classList.remove('is-visible')
        }
      }
      lightbox.classList.toggle('has-nav', lbItems.length > 1)
    }

    function openLightbox(items, startIdx, opts) {
      lbItems = items
      lightbox.classList.toggle('is-natural-size', Boolean(opts && opts.naturalSize))
      renderLightboxAt(startIdx || 0)
      lightbox.classList.add('is-open')
      lightbox.setAttribute('aria-hidden', 'false')
      syncScrollLock()
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open')
      lightbox.classList.remove('is-natural-size')
      lightbox.setAttribute('aria-hidden', 'true')
      syncScrollLock()
    }

    // Expose lightbox helper for dynamic Gallery stage
    window.__openNullSpaceLightbox = openLightbox

    // Prose images
    var proseImgs = Array.from(document.querySelectorAll('.prose img'))
    proseImgs.forEach(function (img, idx) {
      img.addEventListener('click', function () {
        var items = proseImgs.map(function (el) {
          return { src: el.currentSrc || el.src, alt: el.alt || '', caption: el.alt || '', postUrl: '' }
        })
        openLightbox(items, idx)
      })
    })

    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', function (e) {
        e.stopPropagation()
        renderLightboxAt(lbIndex - 1)
      })
    }
    if (lightboxNext) {
      lightboxNext.addEventListener('click', function (e) {
        e.stopPropagation()
        renderLightboxAt(lbIndex + 1)
      })
    }
    if (lightboxClose) {
      lightboxClose.addEventListener('click', function (e) {
        e.stopPropagation()
        closeLightbox()
      })
    }
    lightboxImg.addEventListener('click', function (e) { e.stopPropagation() })
    if (lightboxLink) {
      lightboxLink.addEventListener('click', function (e) { e.stopPropagation() })
    }

    // Touch swipe left/right navigation on mobile
    var lbTouchStartX = 0
    var lbTouchStartY = 0
    lightbox.addEventListener('touchstart', function (e) {
      if (!e.touches || e.touches.length !== 1) return
      lbTouchStartX = e.touches[0].clientX
      lbTouchStartY = e.touches[0].clientY
    }, { passive: true })

    lightbox.addEventListener('touchend', function (e) {
      if (lbItems.length <= 1 || !e.changedTouches || !e.changedTouches.length) return
      var dx = e.changedTouches[0].clientX - lbTouchStartX
      var dy = e.changedTouches[0].clientY - lbTouchStartY
      if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        renderLightboxAt(dx < 0 ? lbIndex + 1 : lbIndex - 1)
      }
    }, { passive: true })

    lightbox.addEventListener('click', closeLightbox)
    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('is-open')) return
      if (e.key === 'Escape') closeLightbox()
      else if (e.key === 'ArrowLeft' && lbItems.length > 1) renderLightboxAt(lbIndex - 1)
      else if (e.key === 'ArrowRight' && lbItems.length > 1) renderLightboxAt(lbIndex + 1)
    })
  }

  /* ========================================================================
     6. Auto-Resize Same-Origin Embedded Iframes (Jupyter Notebooks)
     ======================================================================== */
  document.querySelectorAll('iframe[data-auto-resize]').forEach(function (iframe) {
    function fit() {
      try {
        var doc = iframe.contentWindow && iframe.contentWindow.document
        if (doc && doc.documentElement) {
          var h = Math.max(doc.documentElement.scrollHeight, doc.body ? doc.body.scrollHeight : 0)
          if (h > 100) {
            iframe.style.height = h + 24 + 'px'
            iframe.setAttribute('scrolling', 'no')
          }
        }
      } catch (e) {}
    }
    iframe.addEventListener('load', fit)
    if (iframe.contentDocument && iframe.contentDocument.readyState === 'complete') fit()
  })

  /* ========================================================================
     7. Archives Instant Category Filter (Watermark Year Timeline)
     ======================================================================== */
  var filterButtons = document.querySelectorAll('[data-filter-cat]')
  var archiveTimeline = document.getElementById('archive-timeline')
  var visibleCountEl = document.getElementById('archive-visible-count')

  if (filterButtons.length && archiveTimeline) {
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-filter-cat')
        filterButtons.forEach(function (b) { b.classList.toggle('is-active', b === btn) })

        var totalVisible = 0
        archiveTimeline.querySelectorAll('[data-year-group]').forEach(function (group) {
          var rows = group.querySelectorAll('.wm-row')
          var yearVisible = 0
          rows.forEach(function (row) {
            var match = target === 'all' || row.getAttribute('data-cat') === target
            row.classList.toggle('is-hidden', !match)
            if (match) yearVisible++
          })
          group.classList.toggle('is-hidden', yearVisible === 0)
          totalVisible += yearVisible
        })

        if (visibleCountEl) visibleCountEl.textContent = String(totalVisible)
      })
    })
  }

  /* ========================================================================
     8. Tags Page Live Filter
     ======================================================================== */
  var tagFilterInput = document.getElementById('tag-filter-input')
  var tagsContainer = document.getElementById('tags-container')
  var tagsVisibleCount = document.getElementById('tags-visible-count')
  var tagsFeatured = document.getElementById('tags-featured')

  if (tagFilterInput && tagsContainer) {
    tagFilterInput.addEventListener('input', function () {
      var q = tagFilterInput.value.trim().toLowerCase()
      var total = 0
      var featuredVisible = 0

      tagsContainer.querySelectorAll('[data-tag-item]').forEach(function (item) {
        var name = item.getAttribute('data-tag-name') || ''
        var match = !q || name.indexOf(q) !== -1
        item.classList.toggle('is-hidden', !match)
        if (match) {
          total++
          if (item.classList.contains('ma-ft')) featuredVisible++
        }
      })

      if (tagsFeatured) {
        tagsFeatured.classList.toggle('is-hidden', featuredVisible === 0)
      }
      if (tagsVisibleCount) tagsVisibleCount.textContent = String(total)
    })
  }

  /* ========================================================================
     8b. Gallery — On-Demand Album Switcher & Scroll Lazy Loading (Thumb → HD)
     ======================================================================== */
  var galleryDataEl = document.getElementById('gallery-data')
  var galleryStage = document.getElementById('gallery-stage')
  var galleryAlbumNav = document.getElementById('gallery-album-nav')
  var galleryFilterBtns = document.querySelectorAll('[data-gallery-filter]')
  var galleryCountEl = document.getElementById('gallery-visible-count')

  if (galleryDataEl && galleryStage && galleryAlbumNav) {
    var albums = []
    try { albums = JSON.parse(galleryDataEl.textContent || '[]') } catch (e) {}
    var eagerCount = Number(galleryStage.getAttribute('data-eager-count')) || 6
    var activeGroup = 'all'
    var activeAlbumId = 0
    var lazyObserver = null

    function escHtml(s) {
      return String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
    }

    function getFilteredIds() {
      return albums
        .filter(function (a) { return activeGroup === 'all' || a.group === activeGroup })
        .map(function (a) { return a.id })
    }

    function loadLazyImg(img) {
      var lazySrc = img.getAttribute('data-lazy-src')
      if (!lazySrc) return
      img.removeAttribute('data-lazy-src')
      img.addEventListener('load', function () {
        img.classList.add('is-loaded')
      }, { once: true })
      img.src = lazySrc
      if (img.complete) img.classList.add('is-loaded')
    }

    function observeStageImages() {
      if (lazyObserver) {
        lazyObserver.disconnect()
        lazyObserver = null
      }
      var lazyImgs = Array.from(galleryStage.querySelectorAll('img[data-lazy-src]'))
      if (!lazyImgs.length) return

      if ('IntersectionObserver' in window) {
        lazyObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              loadLazyImg(entry.target)
              lazyObserver.unobserve(entry.target)
            }
          })
        }, { rootMargin: '260px 0px' })
        lazyImgs.forEach(function (img) { lazyObserver.observe(img) })
      } else {
        lazyImgs.forEach(loadLazyImg)
      }
    }

    function openAlbumLightbox(album, startIdx) {
      if (!window.__openNullSpaceLightbox || !album) return
      // Lightbox always displays full HD original image (img.src)
      var items = album.images.map(function (img) {
        return {
          src: img.src,
          alt: img.caption || album.title,
          caption: img.caption
            ? img.caption + ' · ' + album.title + ' (' + album.date + ')'
            : album.title + ' (' + album.date + ')',
          postUrl: album.url,
        }
      })
      window.__openNullSpaceLightbox(items, startIdx)
    }

    function renderStage(albumId) {
      var album = albums[albumId]
      if (!album) return
      activeAlbumId = albumId

      var visibleIds = getFilteredIds()
      var pos = visibleIds.indexOf(albumId)
      var hasPrev = pos > 0
      var hasNext = pos !== -1 && pos < visibleIds.length - 1

      var tiles = album.images
        .map(function (img, idx) {
          var thumbSrc = img.thumb || img.src
          var isEager = idx < eagerCount
          var srcAttr = isEager
            ? 'src="' + thumbSrc + '"'
            : 'data-lazy-src="' + thumbSrc + '"'
          return (
            '<figure class="gallery-tile">' +
            '<img ' + srcAttr + ' alt="' + escHtml(img.caption || album.title) + '" loading="lazy" decoding="async" class="' + (isEager ? 'is-loaded' : 'is-lazy') + '" data-gallery-stage-img="' + idx + '" />' +
            '</figure>'
          )
        })
        .join('')

      galleryStage.innerHTML =
        '<div class="gallery-stage-head">' +
          '<div class="gallery-stage-info">' +
            '<a class="gallery-stage-title" href="' + album.url + '">' + escHtml(album.title) + '</a>' +
            '<div class="gallery-stage-meta">' +
              '<span>' + escHtml(album.group) + '</span>' +
              '<span class="meta-sep" aria-hidden="true">·</span>' +
              '<span>' + escHtml(album.date) + '</span>' +
              '<span class="meta-sep" aria-hidden="true">·</span>' +
              '<span>' + album.images.length + ' 张</span>' +
              '<span class="meta-sep" aria-hidden="true">·</span>' +
              '<a class="gallery-stage-read" href="' + album.url + '">阅读原文 →</a>' +
            '</div>' +
          '</div>' +
          '<div class="gallery-stage-pager">' +
            '<button class="gallery-step-btn" type="button" data-album-step="-1"' + (hasPrev ? '' : ' disabled') + '>← 上一组</button>' +
            '<button class="gallery-step-btn" type="button" data-album-step="1"' + (hasNext ? '' : ' disabled') + '>下一组 →</button>' +
          '</div>' +
        '</div>' +
        '<div class="gallery-grid" id="gallery-grid">' + tiles + '</div>'

      observeStageImages()

      galleryAlbumNav.querySelectorAll('[data-album-pick]').forEach(function (btn) {
        btn.classList.toggle('is-active', Number(btn.getAttribute('data-album-pick')) === albumId)
      })

      if (history.replaceState) {
        history.replaceState(null, '', '#' + encodeURIComponent(album.shortTitle))
      }
    }

    galleryStage.addEventListener('click', function (e) {
      var imgEl = e.target.closest('[data-gallery-stage-img]')
      if (imgEl) {
        var idx = Number(imgEl.getAttribute('data-gallery-stage-img')) || 0
        openAlbumLightbox(albums[activeAlbumId], idx)
        return
      }

      var stepBtn = e.target.closest('[data-album-step]')
      if (stepBtn && !stepBtn.disabled) {
        var delta = Number(stepBtn.getAttribute('data-album-step'))
        var visibleIds = getFilteredIds()
        var pos = visibleIds.indexOf(activeAlbumId)
        var nextPos = pos + delta
        if (nextPos >= 0 && nextPos < visibleIds.length) {
          renderStage(visibleIds[nextPos])
        }
      }
    })

    galleryAlbumNav.addEventListener('click', function (e) {
      var pill = e.target.closest('[data-album-pick]')
      if (!pill) return
      var id = Number(pill.getAttribute('data-album-pick'))
      renderStage(id)
    })

    galleryFilterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeGroup = btn.getAttribute('data-gallery-filter') || 'all'
        galleryFilterBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn) })

        var totalPhotos = 0
        galleryAlbumNav.querySelectorAll('[data-album-pick]').forEach(function (pill) {
          var g = pill.getAttribute('data-album-group')
          var match = activeGroup === 'all' || g === activeGroup
          pill.classList.toggle('is-hidden', !match)
          if (match) {
            var a = albums[Number(pill.getAttribute('data-album-pick'))]
            if (a) totalPhotos += a.images.length
          }
        })

        if (galleryCountEl) galleryCountEl.textContent = String(totalPhotos)

        var visibleIds = getFilteredIds()
        if (visibleIds.length && visibleIds.indexOf(activeAlbumId) === -1) {
          renderStage(visibleIds[0])
        } else if (visibleIds.length) {
          renderStage(activeAlbumId)
        }
      })
    })

    // Initialize lazy observer on SSR stage, or jump to URL hash album
    var initialHash = ''
    try { initialHash = decodeURIComponent((window.location.hash || '').slice(1)) } catch (e) {}
    if (initialHash) {
      var found = albums.find(function (a) { return a.shortTitle === initialHash || a.title === initialHash })
      if (found) renderStage(found.id)
      else observeStageImages()
    } else {
      observeStageImages()
    }
  }

  /* ========================================================================
     9. Command Palette Search (⌘K / Ctrl+K / '/')
     ======================================================================== */
  var searchTrigger = document.getElementById('search-trigger')
  var searchInput = document.getElementById('search-input')
  var searchResults = document.getElementById('search-results')
  var searchIndex = null
  var selectedIdx = 0

  function loadSearchIndex() {
    if (searchIndex) return Promise.resolve(searchIndex)
    return fetch('/search-index.json')
      .then(function (r) { return r.json() })
      .then(function (data) {
        searchIndex = data
        return data
      })
      .catch(function () { return [] })
  }

  function escapeStr(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  function renderSearchMatches(query) {
    if (!searchResults) return
    var q = (query || '').trim().toLowerCase()
    if (!q) {
      searchResults.innerHTML = '<div class="search-empty">键入关键词以检索全部文章</div>'
      return
    }
    var terms = q.split(/\s+/).filter(Boolean)
    var scored = []
    for (var i = 0; i < (searchIndex || []).length; i++) {
      var item = searchIndex[i]
      var titleL = item.t.toLowerCase()
      var catL = item.c.toLowerCase()
      var tagsL = (item.g || []).join(' ').toLowerCase()
      var excL = (item.e || '').toLowerCase()
      var haystack = titleL + ' ' + catL + ' ' + tagsL + ' ' + excL
      var ok = terms.every(function (t) { return haystack.indexOf(t) !== -1 })
      if (!ok) continue
      var score = 0
      terms.forEach(function (t) {
        if (titleL.indexOf(t) !== -1) score += 10
        if (tagsL.indexOf(t) !== -1) score += 5
        if (catL.indexOf(t) !== -1) score += 4
        if (excL.indexOf(t) !== -1) score += 1
      })
      scored.push({ item: item, score: score })
    }

    scored.sort(function (a, b) { return b.score - a.score || b.item.d.localeCompare(a.item.d) })
    var top = scored.slice(0, 14)

    if (!top.length) {
      searchResults.innerHTML = '<div class="search-empty">未找到与 “' + escapeStr(query) + '” 相关的文章</div>'
      return
    }

    selectedIdx = 0
    searchResults.innerHTML = top
      .map(function (entry, idx) {
        var it = entry.item
        return (
          '<a class="search-result-item' + (idx === 0 ? ' is-selected' : '') + '" href="' + it.u + '">' +
          '<div class="search-result-top">' +
          '<span class="search-result-title">' + escapeStr(it.t) + '</span>' +
          '<span class="search-result-meta">' + escapeStr(it.c) + ' · ' + escapeStr(it.d) + '</span>' +
          '</div>' +
          '<div class="search-result-excerpt">' + escapeStr(it.e) + '</div>' +
          '</a>'
        )
      })
      .join('')
  }

  function openSearch() {
    if (!searchModal) return
    closeNavMore()
    if (mobileNav && mobileNav.classList.contains('is-open')) closeMobileNav()
    if (tocDrawer && tocDrawer.classList.contains('is-open') && isMobileViewport()) closeToc()
    searchModal.classList.add('is-open')
    searchModal.setAttribute('aria-hidden', 'false')
    syncScrollLock()
    loadSearchIndex().then(function () {
      if (searchInput && searchInput.value) renderSearchMatches(searchInput.value)
    })
    if (searchInput) {
      searchInput.focus()
      searchInput.select()
    }
  }

  function closeSearch() {
    if (!searchModal) return
    searchModal.classList.remove('is-open')
    searchModal.setAttribute('aria-hidden', 'true')
    syncScrollLock()
  }

  if (searchTrigger) searchTrigger.addEventListener('click', openSearch)
  document.querySelectorAll('[data-close-search]').forEach(function (el) {
    el.addEventListener('click', closeSearch)
  })

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      loadSearchIndex().then(function () {
        renderSearchMatches(searchInput.value)
      })
    })
  }

  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      if (searchModal && searchModal.classList.contains('is-open')) closeSearch()
      else openSearch()
      return
    }

    if (
      e.key === '/' &&
      document.activeElement &&
      !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) &&
      !document.activeElement.isContentEditable
    ) {
      e.preventDefault()
      openSearch()
      return
    }

    if (!searchModal || !searchModal.classList.contains('is-open')) return

    if (e.key === 'Escape') {
      closeSearch()
      return
    }

    var items = searchResults ? Array.from(searchResults.querySelectorAll('.search-result-item')) : []
    if (!items.length) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      selectedIdx = (selectedIdx + 1) % items.length
      items.forEach(function (el, i) { el.classList.toggle('is-selected', i === selectedIdx) })
      items[selectedIdx].scrollIntoView({ block: 'nearest' })
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      selectedIdx = (selectedIdx - 1 + items.length) % items.length
      items.forEach(function (el, i) { el.classList.toggle('is-selected', i === selectedIdx) })
      items[selectedIdx].scrollIntoView({ block: 'nearest' })
    } else if (e.key === 'Enter') {
      e.preventDefault()
      var target = items[selectedIdx]
      if (target) window.location.href = target.getAttribute('href')
    }
  })

  /* ========================================================================
     8c. Books Page — Infinite Scroll, Filter/Search & On-Demand Series Expansion
     ======================================================================== */
  var booksTimeline = document.getElementById('books-timeline')
  var booksDataEl = document.getElementById('books-data')
  if (booksTimeline && booksDataEl) {
    var booksManifest = { batchSize: 20, multiSource: false, entries: [] }
    try { booksManifest = JSON.parse(booksDataEl.textContent || '{}') } catch (e) {}

    var allBookEntries = Array.isArray(booksManifest.entries) ? booksManifest.entries : []
    var bookBatchSize = Number(booksManifest.batchSize) || 20
    var bookMultiSource = Boolean(booksManifest.multiSource)
    var bookById = {}
    allBookEntries.forEach(function (e) { bookById[e.id] = e })

    var booksFilterBtns = document.querySelectorAll('[data-books-filter]')
    var booksSearchInput = document.getElementById('books-filter-input')
    var booksVisibleCount = document.getElementById('books-visible-count')
    var booksNoMatch = document.getElementById('books-no-match')
    var booksSentinel = document.getElementById('books-sentinel')
    var booksLoadStatus = document.getElementById('books-load-status')

    var activeBookFilter = 'all'
    var activeBookTerms = []
    var filteredBookEntries = allBookEntries
    var renderedBookCount = Number(booksTimeline.getAttribute('data-initial-rendered')) || 0

    function bEsc(s) {
      return String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
    }

    function bStarsPlain(rating) {
      if (typeof rating !== 'number' || rating <= 0) return ''
      var filled = Math.round(rating)
      return '★'.repeat(Math.min(5, Math.max(0, filled))) + '☆'.repeat(Math.max(0, 5 - filled))
    }

    function bStarsHtml(rating, showNum) {
      if (typeof rating !== 'number' || rating <= 0) return ''
      var filled = Math.round(rating)
      var full = '★'.repeat(Math.min(5, Math.max(0, filled)))
      var empty = '☆'.repeat(Math.max(0, 5 - filled))
      var num = showNum && Math.floor(rating) !== rating
        ? '<span class="book-rating-num">' + rating.toFixed(1) + '</span>'
        : ''
      return '<span class="book-rating" aria-label="评分 ' + rating + ' / 5" title="' + rating + ' / 5"><span class="book-stars-filled">' + full + '</span><span class="book-stars-empty">' + empty + '</span>' + num + '</span>'
    }

    function bNotesHtml(notes) {
      if (!notes || !notes.length) return ''
      return notes.map(function (n) {
        return '<a class="book-note-link" href="' + bEsc(n.url) + '" title="' + bEsc(n.title) + '">读书笔记 →</a>'
      }).join('')
    }

    function bTagsHtml(tags) {
      if (!tags || !tags.length) return ''
      return '<div class="book-tags">' + tags.map(function (t) {
        return '<span class="book-tag">#' + bEsc(t) + '</span>'
      }).join('') + '</div>'
    }

    function bCoverHtml(cover, title, extraClass, preview) {
      var cls = ['book-cover', extraClass || '', cover && preview ? 'is-zoomable' : ''].filter(Boolean).join(' ')
      if (cover) {
        var frame = '<span class="book-cover-frame"><img src="' + bEsc(cover) + '" alt="' + bEsc(title) + '" loading="lazy" decoding="async" /></span>'
        if (preview) {
          return (
            '<button class="' + cls + '" type="button" data-book-cover-preview' +
            ' data-cover-src="' + bEsc(cover) + '"' +
            ' data-cover-title="' + bEsc(preview.title || title) + '"' +
            ' data-cover-rating="' + bEsc(preview.rating || '') + '"' +
            ' data-cover-date="' + bEsc(preview.date || '') + '"' +
            ' data-cover-url="' + bEsc(preview.url || '') + '"' +
            ' aria-label="查看《' + bEsc(preview.title || title) + '》封面大图">' +
            frame + '</button>'
          )
        }
        return '<div class="' + cls + '">' + frame + '</div>'
      }
      var shortT = title.length > 16 ? title.slice(0, 16) + '…' : title
      return '<div class="' + cls + ' is-fallback" aria-hidden="true"><span class="book-cover-frame"><span class="book-cover-fallback-text">' + bEsc(shortT) + '</span></span></div>'
    }

    function bVolMatch(vol, terms) {
      if (!terms || !terms.length) return false
      var vs = vol.q || ''
      return terms.every(function (t) { return vs.indexOf(t) !== -1 })
    }

    function renderSeriesVolumesHtml(entry, terms) {
      var vols = entry.volumes || []
      var blocks = []
      var inlineBuf = []

      function flushInline() {
        if (!inlineBuf.length) return
        var tiles = inlineBuf.map(function (vol) {
          var fullTitle = vol.title + (vol.subtitle ? '：' + vol.subtitle : '')
          var starsPlain = bStarsPlain(vol.rating)
          var hit = bVolMatch(vol, terms)
          var tipMeta = [
            vol.rating ? bStarsHtml(vol.rating, false) : '',
            vol.readDate ? '<span class="bvt-date">' + bEsc(vol.readDate) + '</span>' : '',
          ].filter(Boolean).join('')

          var btn = bCoverHtml(vol.cover, fullTitle, 'book-cover-tile', {
            title: fullTitle,
            rating: starsPlain,
            date: vol.readDate || '',
            url: vol.sourceUrl || '',
          })

          return (
            '<div class="book-vol-tile' + (hit ? ' is-search-match' : '') + '">' +
              btn +
              '<span class="book-vol-tile-label" title="' + bEsc(fullTitle) + '">' + bEsc(vol.badge || '') + '</span>' +
              '<div class="book-vol-tip" role="tooltip">' +
                '<div class="bvt-title">' + bEsc(fullTitle) + '</div>' +
                (tipMeta ? '<div class="bvt-meta">' + tipMeta + '</div>' : '') +
              '</div>' +
            '</div>'
          )
        }).join('')
        blocks.push('<div class="book-vol-strip">' + tiles + '</div>')
        inlineBuf = []
      }

      vols.forEach(function (vol) {
        var hasRow = Boolean(vol.comment) || (vol.notes && vol.notes.length > 0)
        if (hasRow) {
          flushInline()
          var fullTitle = vol.title + (vol.subtitle ? '：' + vol.subtitle : '')
          var hit = bVolMatch(vol, terms)
          var titleEl = vol.sourceUrl
            ? '<a class="book-vol-title" href="' + bEsc(vol.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + bEsc(vol.title) + '</a>'
            : '<span class="book-vol-title">' + bEsc(vol.title) + '</span>'
          var subEl = vol.subtitle ? '<span class="book-subtitle">：' + bEsc(vol.subtitle) + '</span>' : ''
          var notesEl = bNotesHtml(vol.notes)
          var commentEl = vol.comment ? '<p class="book-vol-comment">' + bEsc(vol.comment) + '</p>' : ''

          blocks.push(
            '<div class="book-vol-row' + (hit ? ' is-search-match' : '') + '">' +
              bCoverHtml(vol.cover, fullTitle, '', {
                title: fullTitle,
                rating: bStarsPlain(vol.rating),
                date: vol.readDate || '',
                url: vol.sourceUrl || '',
              }) +
              '<div class="book-vol-body">' +
                '<div class="book-vol-head">' +
                  '<div class="book-vol-title-wrap">' + titleEl + subEl + '</div>' +
                  '<div class="book-right-meta">' +
                    bStarsHtml(vol.rating, false) +
                    (vol.readDate ? '<time class="book-date" datetime="' + bEsc(vol.readDate) + '">' + bEsc(vol.readDate) + '</time>' : '') +
                  '</div>' +
                '</div>' +
                (notesEl ? '<div class="book-vol-links">' + notesEl + '</div>' : '') +
                commentEl +
              '</div>' +
            '</div>'
          )
        } else {
          inlineBuf.push(vol)
        }
      })

      flushInline()
      return blocks.join('')
    }

    function renderEntryHtml(entry, autoExpandTerms) {
      var metaParts = []
      if (entry.authors && entry.authors.length) metaParts.push(bEsc(entry.authors.join(' / ')))
      if (entry.publisher) metaParts.push(bEsc(entry.publisher))
      if (entry.type === 'book' && entry.pubDate) metaParts.push(bEsc(entry.pubDate))
      if (bookMultiSource && entry.sourceLabel) {
        metaParts.push('<span class="book-source-tag">' + bEsc(entry.sourceLabel) + '</span>')
      }
      var notesHtml = bNotesHtml(entry.notes)
      var metaRow = metaParts.length || notesHtml
        ? '<div class="book-meta">' + metaParts.join('<span class="meta-sep" aria-hidden="true">·</span>') + (notesHtml ? (metaParts.length ? '<span class="meta-sep" aria-hidden="true">·</span>' : '') + notesHtml : '') + '</div>'
        : ''
      var commentHtml = entry.comment ? '<p class="book-comment">' + bEsc(entry.comment) + '</p>' : ''
      var tagsHtml = bTagsHtml(entry.tags)

      if (entry.type === 'series') {
        var shouldExpand = Boolean(
          autoExpandTerms &&
          autoExpandTerms.length &&
          (entry.volumes || []).some(function (v) { return bVolMatch(v, autoExpandTerms) })
        )
        var commentHint = !entry.comment && entry.volComments > 0
          ? '<span class="book-series-hint">含 ' + entry.volComments + ' 条分册短评</span>'
          : ''
        var panelHtml = shouldExpand ? renderSeriesVolumesHtml(entry, autoExpandTerms) : ''

        return (
          '<article class="book-item is-series' + (shouldExpand ? ' is-expanded' : '') + '" data-book-entry data-entry-id="' + bEsc(entry.id) + '" data-type="series">' +
            bCoverHtml(entry.cover, entry.title, 'book-cover-stack', {
              title: entry.title + '（共 ' + entry.volCount + ' 册）',
              rating: bStarsPlain(entry.rating),
              date: entry.dateRange || '',
              url: '',
            }) +
            '<div class="book-body">' +
              '<div class="book-head">' +
                '<div class="book-title-wrap">' +
                  '<button class="book-series-title-btn" type="button" data-series-toggle aria-expanded="' + (shouldExpand ? 'true' : 'false') + '">' +
                    '<span class="book-title-text">' + bEsc(entry.title) + '</span>' +
                    '<span class="book-series-badge">系列 · ' + entry.volCount + ' 册</span>' +
                  '</button>' +
                '</div>' +
                '<div class="book-right-meta">' +
                  bStarsHtml(entry.rating, true) +
                  (entry.dateRange ? '<span class="book-date">' + bEsc(entry.dateRange) + '</span>' : '') +
                '</div>' +
              '</div>' +
              metaRow +
              commentHtml +
              tagsHtml +
              '<div class="book-series-actions">' +
                '<button class="book-series-toggle" type="button" data-series-toggle aria-expanded="' + (shouldExpand ? 'true' : 'false') + '" data-label-closed="展开全部 ' + entry.volCount + ' 册" data-label-open="收起分册">' +
                  '<span class="bst-label">' + (shouldExpand ? '收起分册' : '展开全部 ' + entry.volCount + ' 册') + '</span>' +
                  '<span class="bst-arrow" aria-hidden="true">▾</span>' +
                '</button>' +
                commentHint +
              '</div>' +
              '<div class="book-series-volumes" data-series-panel' + (shouldExpand ? ' data-rendered="1"' : ' hidden') + '>' + panelHtml + '</div>' +
            '</div>' +
          '</article>'
        )
      }

      var titleHtml = entry.sourceUrl
        ? '<a class="book-title-link" href="' + bEsc(entry.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + bEsc(entry.title) + '</a>'
        : '<span class="book-title-text">' + bEsc(entry.title) + '</span>'
      var subHtml = entry.subtitle ? '<span class="book-subtitle">：' + bEsc(entry.subtitle) + '</span>' : ''
      var shortDate = entry.readDate ? entry.readDate.slice(5).replace('-', '.') : ''

      return (
        '<article class="book-item" data-book-entry data-entry-id="' + bEsc(entry.id) + '" data-type="book">' +
          bCoverHtml(entry.cover, entry.title, '', {
            title: entry.title + (entry.subtitle ? '：' + entry.subtitle : ''),
            rating: bStarsPlain(entry.rating),
            date: entry.readDate || '',
            url: entry.sourceUrl || '',
          }) +
          '<div class="book-body">' +
            '<div class="book-head">' +
              '<div class="book-title-wrap">' + titleHtml + subHtml + '</div>' +
              '<div class="book-right-meta">' +
                bStarsHtml(entry.rating, false) +
                (shortDate ? '<time class="book-date" datetime="' + bEsc(entry.readDate) + '" title="' + bEsc(entry.readDate) + '">' + bEsc(shortDate) + '</time>' : '') +
              '</div>' +
            '</div>' +
            metaRow +
            commentHtml +
            tagsHtml +
          '</div>' +
        '</article>'
      )
    }

    function updateSentinelUI() {
      var total = filteredBookEntries.length
      if (booksNoMatch) booksNoMatch.classList.toggle('is-hidden', total > 0)
      if (!booksSentinel || !booksLoadStatus) return
      booksSentinel.classList.toggle('is-hidden', total === 0)
      if (renderedBookCount < total) {
        booksSentinel.classList.remove('is-done')
        booksLoadStatus.textContent = '已加载 ' + renderedBookCount + ' / ' + total + ' · 向下滚动加载更多'
      } else {
        booksSentinel.classList.add('is-done')
        booksLoadStatus.textContent = total ? '已显示全部 ' + total + ' 条' : ''
      }
    }

    function appendNextBatch() {
      if (renderedBookCount >= filteredBookEntries.length) {
        updateSentinelUI()
        return
      }

      var slice = filteredBookEntries.slice(renderedBookCount, renderedBookCount + bookBatchSize)
      var lastYearSection = booksTimeline.lastElementChild
      var lastYear = lastYearSection ? lastYearSection.getAttribute('data-books-year') : null
      var lastList = lastYearSection ? lastYearSection.querySelector('.books-list') : null

      slice.forEach(function (entry) {
        if (!lastList || lastYear !== entry.year) {
          var sec = document.createElement('section')
          sec.className = 'wm-year-group books-year-group'
          sec.setAttribute('data-books-year', entry.year)
          sec.innerHTML =
            '<div class="wm-year-bg" aria-hidden="true">' + bEsc(entry.year) + '</div>' +
            '<div class="books-list"></div>'
          booksTimeline.appendChild(sec)
          lastYearSection = sec
          lastYear = entry.year
          lastList = sec.querySelector('.books-list')
        }
        lastList.insertAdjacentHTML('beforeend', renderEntryHtml(entry, activeBookTerms))
      })

      renderedBookCount += slice.length
      updateSentinelUI()
    }

    function setSeriesExpanded(item, expanded) {
      var panel = item.querySelector('[data-series-panel]')
      if (!panel) return
      if (expanded && !panel.getAttribute('data-rendered')) {
        var entry = bookById[item.getAttribute('data-entry-id')]
        if (entry) {
          panel.innerHTML = renderSeriesVolumesHtml(entry, activeBookTerms)
          panel.setAttribute('data-rendered', '1')
        }
      }
      item.classList.toggle('is-expanded', expanded)
      panel.hidden = !expanded
      item.querySelectorAll('[data-series-toggle]').forEach(function (btn) {
        btn.setAttribute('aria-expanded', expanded ? 'true' : 'false')
        var labelEl = btn.querySelector('.bst-label')
        if (labelEl) {
          labelEl.textContent = expanded
            ? btn.getAttribute('data-label-open') || '收起'
            : btn.getAttribute('data-label-closed') || '展开'
        }
      })
    }

    function buildCoverLightboxItem(btn) {
      var title = btn.getAttribute('data-cover-title') || ''
      var rating = btn.getAttribute('data-cover-rating') || ''
      var date = btn.getAttribute('data-cover-date') || ''
      var url = btn.getAttribute('data-cover-url') || ''
      var parts = [title, rating, date].filter(Boolean)
      return {
        src: btn.getAttribute('data-cover-src') || '',
        alt: title,
        caption: parts.join(' · '),
        postUrl: url,
        linkLabel: url ? '豆瓣页面 ↗' : '',
        external: Boolean(url),
      }
    }

    booksTimeline.addEventListener('click', function (e) {
      var coverBtn = e.target.closest('[data-book-cover-preview]')
      if (coverBtn && window.__openNullSpaceLightbox) {
        var panel = coverBtn.closest('[data-series-panel]')
        if (panel) {
          var siblings = Array.from(panel.querySelectorAll('[data-book-cover-preview]'))
          var startIdx = siblings.indexOf(coverBtn)
          var items = siblings.map(buildCoverLightboxItem)
          window.__openNullSpaceLightbox(items, startIdx >= 0 ? startIdx : 0, { naturalSize: true })
        } else {
          window.__openNullSpaceLightbox([buildCoverLightboxItem(coverBtn)], 0, { naturalSize: true })
        }
        return
      }

      var toggle = e.target.closest('[data-series-toggle]')
      if (!toggle) return
      var item = toggle.closest('.book-item.is-series')
      if (!item) return
      setSeriesExpanded(item, !item.classList.contains('is-expanded'))
    })

    function applyBooksFilter() {
      var q = booksSearchInput ? booksSearchInput.value.trim().toLowerCase() : ''
      activeBookTerms = q ? q.split(/\s+/).filter(Boolean) : []

      filteredBookEntries = allBookEntries.filter(function (entry) {
        if (activeBookFilter === 'five' && !entry.five) return false
        if (activeBookFilter === 'series' && entry.type !== 'series') return false
        if (activeBookFilter === 'commented' && !entry.commented) return false
        if (activeBookFilter === 'notes' && (!entry.notes || !entry.notes.length)) return false
        if (activeBookTerms.length) {
          var hay = entry.q || ''
          return activeBookTerms.every(function (t) { return hay.indexOf(t) !== -1 })
        }
        return true
      })

      if (booksVisibleCount) booksVisibleCount.textContent = String(filteredBookEntries.length)
      booksTimeline.innerHTML = ''
      renderedBookCount = 0
      appendNextBatch()
    }

    booksFilterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeBookFilter = btn.getAttribute('data-books-filter') || 'all'
        booksFilterBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn) })
        applyBooksFilter()
      })
    })

    if (booksSearchInput) {
      booksSearchInput.addEventListener('input', applyBooksFilter)
    }

    // Infinite scroll via IntersectionObserver
    if (booksSentinel && 'IntersectionObserver' in window) {
      var booksObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (ent) {
          if (ent.isIntersecting && renderedBookCount < filteredBookEntries.length) {
            appendNextBatch()
          }
        })
      }, { rootMargin: '420px 0px' })
      booksObserver.observe(booksSentinel)
    } else if (booksSentinel) {
      booksSentinel.addEventListener('click', appendNextBatch)
    }

    updateSentinelUI()
  }

  /* ========================================================================
     10. On-Demand Disqus Loader
     ======================================================================== */
  var loadDisqusBtn = document.getElementById('load-disqus-btn')
  var commentsSection = document.getElementById('comments')
  if (loadDisqusBtn && commentsSection) {
    loadDisqusBtn.addEventListener('click', function () {
      var shortname = commentsSection.getAttribute('data-disqus-shortname')
      var pageUrl = commentsSection.getAttribute('data-page-url')
      var pageId = commentsSection.getAttribute('data-page-id')
      if (!shortname) return

      var wrap = document.getElementById('disqus-trigger-wrap')
      if (wrap) wrap.style.display = 'none'

      window.disqus_config = function () {
        this.page.url = pageUrl
        this.page.identifier = pageId
      }
      var d = document
      var s = d.createElement('script')
      s.src = 'https://' + shortname + '.disqus.com/embed.js'
      s.setAttribute('data-timestamp', String(+new Date()))
      ;(d.head || d.body).appendChild(s)
    })
  }
})()
