import './style.css';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Preloader Fade-out
  const loader = document.getElementById('loader');
  if (loader) {
    // Wait slightly after DOM load for visual polish
    window.addEventListener('load', () => {
      loader.style.opacity = '0';
      setTimeout(() => {
        loader.style.visibility = 'hidden';
      }, 500);
    });

    // Safety fallback: Hide loader after 3 seconds in case window load event doesn't fire
    setTimeout(() => {
      loader.style.opacity = '0';
      setTimeout(() => {
        loader.style.visibility = 'hidden';
      }, 500);
    }, 3000);
  }

  // 2. Header Scroll Shrink & Sticky Effect
  const header = document.querySelector('.main-header');
  const scrollThreshold = 50;

  const handleScrollHeader = () => {
    if (window.scrollY > scrollThreshold) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScrollHeader);
  handleScrollHeader(); // Initialize check on load

  // 3. Mobile Navigation Menu Toggle
  const mobileNavToggle = document.querySelector('.mobile-nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  if (mobileNavToggle && mobileMenu) {
    mobileNavToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      mobileNavToggle.classList.toggle('open');
      mobileNavToggle.setAttribute('aria-expanded', isOpen);
      mobileMenu.setAttribute('aria-hidden', !isOpen);
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        mobileNavToggle.classList.remove('open');
        mobileNavToggle.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
      });
    });
  }

  // 4. Count-up Statistics (IntersectionObserver triggered)
  const statsSection = document.querySelector('.hero-stats');
  const statCards = document.querySelectorAll('.stat-card');

  const animateCounter = (card) => {
    const target = parseInt(card.getAttribute('data-target'), 10);
    const suffix = card.getAttribute('data-suffix') || '';
    const numberEl = card.querySelector('.stat-number');
    
    let current = 0;
    const duration = 1500; // Total counter duration in ms
    const steps = 60; // Frame count
    const stepTime = duration / steps;
    const increment = Math.ceil(target / steps);
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      numberEl.textContent = current + suffix;
    }, stepTime);
  };

  if ('IntersectionObserver' in window && statsSection) {
    const statsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          statCards.forEach(card => animateCounter(card));
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    statsObserver.observe(statsSection);
  } else {
    // Immediate fallback for unsupported browsers
    setTimeout(() => {
      statCards.forEach(card => animateCounter(card));
    }, 1000);
  }

  // 5. Testimonial Carousel Setup
  const track = document.querySelector('.carousel-track');
  const prevBtn = document.querySelector('.prev-btn');
  const nextBtn = document.querySelector('.next-btn');
  const dots = document.querySelectorAll('.dot-btn');

  if (track && prevBtn && nextBtn && dots.length > 0) {
    const getSlideWidth = () => {
      const slide = track.querySelector('.carousel-slide');
      return slide ? slide.offsetWidth + 32 : 0; // width + gap
    };

    const updateActiveDot = () => {
      const scrollPosition = track.scrollLeft;
      const slideWidth = getSlideWidth();
      if (slideWidth === 0) return;
      const activeIndex = Math.round(scrollPosition / slideWidth);

      dots.forEach((dot, idx) => {
        if (idx === activeIndex) {
          dot.classList.add('active');
          dot.setAttribute('aria-selected', 'true');
        } else {
          dot.classList.remove('active');
          dot.setAttribute('aria-selected', 'false');
        }
      });
    };

    const scrollToSlide = (index) => {
      const slideWidth = getSlideWidth();
      track.scrollTo({
        left: index * slideWidth,
        behavior: 'smooth'
      });
    };

    prevBtn.addEventListener('click', () => {
      const slideWidth = getSlideWidth();
      const activeIndex = Math.round(track.scrollLeft / slideWidth);
      const targetIndex = activeIndex > 0 ? activeIndex - 1 : dots.length - 1;
      scrollToSlide(targetIndex);
    });

    nextBtn.addEventListener('click', () => {
      const slideWidth = getSlideWidth();
      const activeIndex = Math.round(track.scrollLeft / slideWidth);
      const targetIndex = activeIndex < dots.length - 1 ? activeIndex + 1 : 0;
      scrollToSlide(targetIndex);
    });

    dots.forEach(dot => {
      dot.addEventListener('click', (e) => {
        const targetIndex = parseInt(e.target.getAttribute('data-slide'), 10);
        scrollToSlide(targetIndex);
      });
    });

    // Synchronize indicators on scroll
    let scrollTimeout;
    track.addEventListener('scroll', () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(updateActiveDot, 50);
    });

    // Autoplay testimonials
    let autoplayInterval = setInterval(() => {
      const slideWidth = getSlideWidth();
      const activeIndex = Math.round(track.scrollLeft / slideWidth);
      const targetIndex = activeIndex < dots.length - 1 ? activeIndex + 1 : 0;
      scrollToSlide(targetIndex);
    }, 6000);

    const resetAutoplay = () => {
      clearInterval(autoplayInterval);
      autoplayInterval = setInterval(() => {
        const slideWidth = getSlideWidth();
        const activeIndex = Math.round(track.scrollLeft / slideWidth);
        const targetIndex = activeIndex < dots.length - 1 ? activeIndex + 1 : 0;
        scrollToSlide(targetIndex);
      }, 6000);
    };

    // Reset autoplay timers upon user interaction
    track.addEventListener('touchstart', resetAutoplay, { passive: true });
    prevBtn.addEventListener('click', resetAutoplay);
    nextBtn.addEventListener('click', resetAutoplay);
    dots.forEach(dot => dot.addEventListener('click', resetAutoplay));
  }

  // 6. Booking Form and Success Modal Dialog
  const bookingForm = document.getElementById('booking-form');
  const successModal = document.getElementById('booking-success-modal');

  if (bookingForm && successModal) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Read form data (mock processing)
      const formData = new FormData(bookingForm);
      const name = formData.get('name');
      const phone = formData.get('phone');
      const email = formData.get('email');
      const condition = formData.get('condition');
      const preferredDate = formData.get('preferred_date');
      const message = formData.get('message');

      console.log('Clinical Booking Submission Received:', {
        name,
        phone,
        email,
        condition,
        preferredDate,
        message
      });

      // Clear the inputs
      bookingForm.reset();

      // Open native HTML5 modal dialog
      successModal.showModal();
    });
  }

  // 7. Back to Top Button Show/Hide
  const backToTopBtn = document.getElementById('back-to-top');

  if (backToTopBtn) {
    const toggleBackToTop = () => {
      if (window.scrollY > 400) {
        backToTopBtn.classList.add('show');
      } else {
        backToTopBtn.classList.remove('show');
      }
    };

    window.addEventListener('scroll', toggleBackToTop);
    toggleBackToTop(); // Initial check

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // 8. Progressive Enhancement Fallback for Scroll-driven animations
  if (!CSS.supports('(animation-timeline: view()) and (animation-range: entry)')) {
    const revealSections = document.querySelectorAll('.scroll-reveal');
    
    revealSections.forEach(section => {
      section.classList.add('scroll-reveal-element');
    });

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          revealObserver.unobserve(entry.target); // Trigger animation once
        }
      });
    }, { 
      threshold: 0.1, 
      rootMargin: '0px 0px -80px 0px' 
    });

    revealSections.forEach(section => revealObserver.observe(section));
  }
});
