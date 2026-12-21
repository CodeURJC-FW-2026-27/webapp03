/**
* Template Name: PhotoFolio
* Template URL: https://bootstrapmade.com/photofolio-bootstrap-photography-website-template/
* Updated: Aug 07 2024 with Bootstrap v5.3.3
* Author: BootstrapMade.com
* License: https://bootstrapmade.com/license/
*/

(function() {
  "use strict";

  const destinationList = document.querySelector('#destination-list');
  if (destinationList) {
    const status = document.querySelector('#destination-load-status');
    let nextPage = Number(destinationList.dataset.currentPage) + 1;
    let hasMore = destinationList.dataset.hasMore === 'true';
    let isLoading = false;

    async function loadNextPage() {
      if (isLoading || !hasMore) return;

      isLoading = true;
      let shouldCheckScrollPosition = false;
      status.innerHTML = '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> Cargando destinos...';

      const params = new URLSearchParams({
        page: nextPage,
        search: destinationList.dataset.search,
        priceRange: destinationList.dataset.priceRange
      });

      try {
        const response = await fetch(`/api/destinations?${params}`);
        if (!response.ok) {
          throw new Error(`Error del servidor (${response.status})`);
        }

        const result = await response.json();
        destinationList.insertAdjacentHTML('beforeend', result.html);
        nextPage++;
        hasMore = result.hasMore;
        destinationList.dataset.hasMore = String(hasMore);
        shouldCheckScrollPosition = true;
        status.textContent = hasMore ? '' : 'No hay más destinos.';
      } catch (error) {
        console.error('No se pudieron cargar más destinos:', error);
        status.textContent = 'No se pudieron cargar más destinos.';
      } finally {
        isLoading = false;
        if (shouldCheckScrollPosition) checkScrollPosition();
      }
    }

    function checkScrollPosition() {
      const nearPageEnd = window.innerHeight + window.scrollY
        >= document.documentElement.scrollHeight - 300;
      if (nearPageEnd) loadNextPage();
    }

    window.addEventListener('scroll', checkScrollPosition);
    checkScrollPosition();
  }

  document.querySelectorAll('.activity-delete-form').forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();

      const button = form.querySelector('button[type="submit"]');
      const spinner = form.querySelector('.activity-delete-spinner');
      button.disabled = true;
      spinner.classList.remove('d-none');

      setTimeout(async () => {
        try {
          const response = await fetch(form.action, { method: 'POST' });

          if (!response.ok) {
            let message = `Error del servidor (${response.status})`;
            if (response.headers.get('content-type')?.includes('application/json')) {
              const error = await response.json();
              message = error.error || message;
            }
            throw new Error(message);
          }

          form.closest('.activity-item').remove();
        } catch (error) {
          console.error('No se pudo borrar la actividad:', error);
          document.getElementById('activity-delete-error-message').textContent =
            error.message || 'No se pudo borrar la actividad.';

          bootstrap.Modal.getOrCreateInstance(
            document.getElementById('activity-delete-error-modal')
          ).show();
        } finally {
          button.disabled = false;
          spinner.classList.add('d-none');
        }
      }, 1000);
    });
  });

  /**
   * Apply .scrolled class to the body as the page is scrolled down
   */
  function toggleScrolled() {
    const selectBody = document.querySelector('body');
    const selectHeader = document.querySelector('#header');
    if (!selectHeader.classList.contains('scroll-up-sticky') && !selectHeader.classList.contains('sticky-top') && !selectHeader.classList.contains('fixed-top')) return;
    window.scrollY > 100 ? selectBody.classList.add('scrolled') : selectBody.classList.remove('scrolled');
  }

  document.addEventListener('scroll', toggleScrolled);
  window.addEventListener('load', toggleScrolled);

  /**
   * Mobile nav toggle
   */
  const mobileNavToggleBtn = document.querySelector('.mobile-nav-toggle');

  function mobileNavToogle() {
    document.querySelector('body').classList.toggle('mobile-nav-active');
    mobileNavToggleBtn.classList.toggle('bi-list');
    mobileNavToggleBtn.classList.toggle('bi-x');
  }
  mobileNavToggleBtn.addEventListener('click', mobileNavToogle);

  /**
   * Hide mobile nav on same-page/hash links
   */
  document.querySelectorAll('#navmenu a').forEach(navmenu => {
    navmenu.addEventListener('click', () => {
      if (document.querySelector('.mobile-nav-active')) {
        mobileNavToogle();
      }
    });

  });

  /**
   * Toggle mobile nav dropdowns
   */
  document.querySelectorAll('.navmenu .toggle-dropdown').forEach(navmenu => {
    navmenu.addEventListener('click', function(e) {
      e.preventDefault();
      this.parentNode.classList.toggle('active');
      this.parentNode.nextElementSibling.classList.toggle('dropdown-active');
      e.stopImmediatePropagation();
    });
  });

  /**
   * Preloader
   */
  const preloader = document.querySelector('#preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        preloader.classList.add('loaded');
      }, 1000);
      setTimeout(() => {
        preloader.remove();
      }, 2000);
    });
  }

  /**
   * Scroll top button
   */
  let scrollTop = document.querySelector('.scroll-top');

  function toggleScrollTop() {
    if (scrollTop) {
      window.scrollY > 100 ? scrollTop.classList.add('active') : scrollTop.classList.remove('active');
    }
  }
  scrollTop.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  window.addEventListener('load', toggleScrollTop);
  document.addEventListener('scroll', toggleScrollTop);

  /**
   * Animation on scroll function and init
   */
  function aosInit() {
    AOS.init({
      duration: 600,
      easing: 'ease-in-out',
      once: true,
      mirror: false
    });
  }
  window.addEventListener('load', aosInit);

  /**
   * Initiate glightbox
   */
  const glightbox = GLightbox({
    selector: '.glightbox'
  });

  /**
   * Init swiper sliders
   */
  function initSwiper() {
    document.querySelectorAll(".init-swiper").forEach(function(swiperElement) {
      let config = JSON.parse(
        swiperElement.querySelector(".swiper-config").innerHTML.trim()
      );

      if (swiperElement.classList.contains("swiper-tab")) {
        initSwiperWithCustomPagination(swiperElement, config);
      } else {
        new Swiper(swiperElement, config);
      }
    });
  }

  window.addEventListener("load", initSwiper);

})();

window.showAlertWindow = function(destinationId) {
    if (!destinationId) return;

    const modalElement = document.getElementById("deleteModal");
    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
    const confirmButton = document.getElementById("confirmDeleteButton");

    // Mostrar modal de confirmación
    modal.show();

    confirmButton.onclick = async function() {
        const originalHTML = confirmButton.innerHTML;

        // Mostrar spinner
        confirmButton.disabled = true;
        confirmButton.innerHTML = `
            <span class="spinner-border spinner-border-sm"
                  role="status" aria-hidden="true"></span>
            Eliminando...
        `;

        try {
            const response = await fetch(
                `/destinations/${encodeURIComponent(destinationId)}`,
                {
                    method: "DELETE"
                }
            );

            if (!response.ok) {
                let message = `Error del servidor (${response.status})`;

                try {
                    const data = await response.json();
                    message = data.error || message;
                } catch {
                }

                throw new Error(message);
            }

            window.location.href = "/";

        } catch (error) {
            console.error("No se pudo borrar el destino:", error);

            modal.hide();

            document.getElementById("deleteErrorMessage").textContent =
                `No se pudo borrar el destino. ${error.message}`;

            const errorModal = bootstrap.Modal.getOrCreateInstance(
                document.getElementById("deleteErrorModal")
            );

            modalElement.addEventListener("hidden.bs.modal", function() {
                errorModal.show();
            }, { once: true });

        } finally {
            confirmButton.disabled = false;
            confirmButton.innerHTML = originalHTML;
        }
    };
};