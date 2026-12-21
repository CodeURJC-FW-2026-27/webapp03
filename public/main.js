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

  document.addEventListener('submit', event => {
    if (!(event.target instanceof HTMLFormElement) ||
        !event.target.matches('.activity-delete-form')) return;

    event.preventDefault();
    const form = event.target;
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

        const activity = form.closest('.activity-item');
        const activitiesList = form.closest('#activities-list');
        if (!activity || !activitiesList) {
          throw new Error('No se pudo actualizar la lista de actividades.');
        }

        activity.remove();
        if (!activitiesList.querySelector('.activity-item')) {
          let noActivitiesMessage = document.getElementById('no-activities-message');
          if (!noActivitiesMessage) {
            noActivitiesMessage = document.createElement('p');
            noActivitiesMessage.id = 'no-activities-message';
            noActivitiesMessage.textContent = 'Este destino todavía no tiene actividades.';
            activitiesList.after(noActivitiesMessage);
          }
          noActivitiesMessage.hidden = false;
        }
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
      preloader.classList.add('loaded');
      setTimeout(() => {
        preloader.remove();
      }, 450);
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

    modal.show();

    confirmButton.onclick = async function() {
        const originalHTML = confirmButton.innerHTML;

        confirmButton.disabled = true;
        confirmButton.innerHTML = `<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                  Eliminando...`;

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

function addActivityToList(activity, destinationId) {
    const activitiesList = document.getElementById("activities-list");
    const noActivitiesMessage = document.getElementById("no-activities-message");

    if (!activitiesList) {
        throw new Error("No se encuentra la lista de actividades.");
    }

    const activityElement = document.createElement("div");
    activityElement.className = "row gy-4 mb-4 activity-item";

    const destinationPath = encodeURIComponent(destinationId);
    const activityPath = encodeURIComponent(activity._id);

    activityElement.innerHTML = 
          `<div class="col-md-6">
            <div class="d-flex align-items-center gap-3 mb-3">
                <h5 class="mb-0">${escapeHtml(activity.title)}</h5>

                <div class="d-flex gap-2">
                    <a href="/destinations/${destinationPath}/activities/${activityPath}/edit"
                       class="btn btn-success">
                        Editar
                    </a>

                    <form action="/destinations/${destinationPath}/activities/${activityPath}/delete"
                          method="post" class="m-0 activity-delete-form">
                        <button type="submit" class="btn btn-danger">
                            Borrar
                            <span class="spinner-border spinner-border-sm d-none activity-delete-spinner" aria-hidden="true"></span>
                        </button>
                    </form>
                </div>
            </div>

            ${activity.imageUrl ? `
                <img src="${escapeHtml(activity.imageUrl)}"
                     alt="${escapeHtml(activity.title)}"
                     style="width: 350px; max-width: 100%; margin: 30px 0;">
            ` : ""}

            <p>Descripción: ${escapeHtml(activity.description)}</p>
            <p>Precio: ${escapeHtml(activity.price)} €</p>
            <p>Categoría: ${escapeHtml(activity.category)}</p>

            <p>${activity.requiresBooking
                ? "Se necesita reserva previa"
                : "No se necesita reserva previa"}</p>
          </div>`;

    activitiesList.appendChild(activityElement);

    if (noActivitiesMessage) {
        noActivitiesMessage.hidden = true;
    }
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[character];
    });
}

const activityForm = document.getElementById("activityForm");

if (activityForm) {
    activityForm.addEventListener("submit", async function(event) {

        if (!activityForm.action.endsWith("/new")) {
            return;
        }

        event.preventDefault();

        const submitButton = activityForm.querySelector('button[type="submit"]');
        const fields = activityForm.querySelectorAll("input, select, textarea");

        fields.forEach(field => {
            field.classList.remove("is-invalid");
            field.setCustomValidity("");

            const feedback = document.getElementById(`${field.id}-error`);
            if (feedback) feedback.textContent = "";
        });

        activityForm.classList.remove("was-validated");

        fields.forEach(field => {
            if (field.required && !field.value.trim()) {
                field.setCustomValidity("Este campo es obligatorio.");
            }

            if (field.type === "number" && field.value !== "" &&
                (!Number.isFinite(Number(field.value)) || Number(field.value) < 0)) {
                field.setCustomValidity("Introduce un número válido igual o superior a cero.");
            }
        });

        if (!activityForm.checkValidity()) {
            fields.forEach(field => {
                if (!field.checkValidity()) {
                    field.classList.add("is-invalid");

                    const feedback = document.getElementById(`${field.id}-error`);
                    if (feedback) {
                        feedback.textContent = field.validationMessage;
                    }
                }
            });

            activityForm.classList.add("was-validated");
            return;
        }

        const formData = new FormData(activityForm);

        submitButton.disabled = true;
        submitButton.innerHTML = `
            <span class="spinner-border spinner-border-sm" aria-hidden="true"></span>
            Creando actividad...
        `;

        try {
            const response = await fetch(activityForm.action, {
                method: "POST",
                body: formData
            });

            let result;
            try {
                result = await response.json();
            } catch {
                throw new Error(`Respuesta inesperada del servidor (${response.status})`);
            }

            if (!response.ok) {
                if (result.fieldErrors) {
                    Object.entries(result.fieldErrors).forEach(([fieldName, message]) => {
                        const field = activityForm.elements.namedItem(fieldName);
                        const feedback = document.getElementById(`${field?.id}-error`);

                        if (field) {
                            field.classList.add("is-invalid");
                        }

                        if (feedback) {
                            feedback.textContent = message;
                        }
                    });
                    document.getElementById("activityErrorMessage").textContent = result.message || "Revisa los errores del formulario.";
                    bootstrap.Modal.getOrCreateInstance(document.getElementById("activityErrorModal")).show();
                    return;
                }

                throw new Error(result.message || "No se ha podido crear la actividad.");
            }

            const destinationId = new URL(activityForm.action).pathname.split("/")[2];
            addActivityToList(result.activity, destinationId)
            activityForm.reset();
            activityForm.classList.remove("was-validated");

            fields.forEach(field => {
              field.classList.remove("is-invalid");
              field.setCustomValidity("");

              const feedback = document.getElementById(`${field.id}-error`);

              if (feedback) {
                  feedback.textContent = "";
              }
            });

        } catch (error) {
            console.error("Error creating activity:", error);

            document.getElementById("activityErrorMessage").textContent = error.message;

            bootstrap.Modal.getOrCreateInstance(
                document.getElementById("activityErrorModal")
            ).show();

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Guardar";
        }
    });
}