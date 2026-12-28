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
          lightboxLink.classList.add('is-visible')
        } else {
          lightboxLink.classList.remove('is-visible')
        }
      }
      lightbox.classList.toggle('has-nav', lbItems.length > 1)
    }

    function openLightbox(items, startIdx) {
      lbItems = items
      renderLightboxAt(startIdx || 0)
      lightbox.classList.add('is-open')
      lightbox.setAttribute('aria-hidden', 'false')
      syncScrollLock()
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open')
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
