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
        status.textContent = '';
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

  document.addEventListener('submit', async event => {
    if (!(event.target instanceof HTMLFormElement) ||
        !event.target.matches('.activity-delete-form')) return;

    event.preventDefault();
    const form = event.target;
    const button = form.querySelector('button[type="submit"]');
    const spinner = form.querySelector('.activity-delete-spinner');
    button.disabled = true;
    spinner.classList.remove('d-none');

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
    activityElement.dataset.id = activity._id;

    const destinationPath = encodeURIComponent(destinationId);
    const activityPath = encodeURIComponent(activity._id);

    activityElement.innerHTML = 
            `<div class="activity-view">
              <div class="col-md-6">
              <div class="d-flex align-items-center gap-3 mb-3">
                  <h5 class="mb-0">${escapeHtml(activity.title)}</h5>

                  <div class="d-flex gap-2">
                      <button type="button" class="btn btn-success activity-edit-button"
                          data-title="${escapeHtml(activity.title)}"
                          data-price="${escapeHtml(activity.price)}"
                          data-category="${escapeHtml(activity.category)}"
                          data-description="${escapeHtml(activity.description)}"
                          data-booking="${activity.requiresBooking}"
                          data-image="${escapeHtml(activity.imageUrl)}">
                          Editar
                      </button>

                      <form action="/destinations/${destinationPath}/activities/${activityPath}/delete"
                            method="post" class="m-0 activity-delete-form">
                          <button type="submit" class="btn btn-danger">
                              Borrar<span class="spinner-border spinner-border-sm d-none activity-delete-spinner" aria-hidden="true"></span>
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
              </div>
            </div>
            <div class="activity-edit-form d-none"></div>`;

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

function enableActivityTitleValidation(form) {
    const field = form.elements.namedItem("activity-title");
    const feedback = field.nextElementSibling;
    let requestNumber = 0;

    field.addEventListener("input", async () => {
        const title = field.value.trim();
        const currentRequest = ++requestNumber;

        if (!title) {
            field.classList.remove("is-invalid");
            if (feedback?.classList.contains("invalid-feedback")) {
                feedback.textContent = "";
            }
            return;
        }

        const destinationId = new URL(form.action).pathname.split("/")[2];
        const activityId = form.classList.contains("activity-inline-edit")
            ? form.closest(".activity-item")?.dataset.id
            : "";
        const params = new URLSearchParams({ title });

        if (activityId) {
            params.set("activityId", activityId);
        }

        try {
            const response = await fetch(
                `/api/destinations/${encodeURIComponent(destinationId)}/activities/check-title?${params}`
            );

            if (!response.ok) {
                throw new Error(`Error del servidor (${response.status})`);
            }

            const result = await response.json();

            if (currentRequest !== requestNumber || field.value.trim() !== title) {
                return;
            }

            const message = result.exists
                ? "Ya existe una actividad con ese título."
                : "";
            field.classList.toggle("is-invalid", message !== "");

            if (feedback?.classList.contains("invalid-feedback")) {
                feedback.textContent = message;
            }
        } catch (error) {
            console.error("No se pudo comprobar el título de la actividad:", error);

            if (currentRequest === requestNumber && field.value.trim() === title) {
                field.classList.add("is-invalid");
                if (feedback?.classList.contains("invalid-feedback")) {
                    feedback.textContent = "No se pudo comprobar el título.";
                }
            }
        }
    });
}

const activityForm = document.getElementById("activityForm");

if (activityForm) {
    enableActivityTitleValidation(activityForm);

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

            if (field.type === "file" && field.files.length > 0 &&
                !field.files[0].type.startsWith("image/")) {
                field.setCustomValidity("Selecciona un archivo de imagen valido.");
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

function clearActivityImagePreview(form) {
    const preview = form.querySelector(".activity-selected-image-preview");
    const previewUrl = preview?.getAttribute("src");

    if (previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
        preview.removeAttribute("src");
    }
}

document.addEventListener("click", function(event) {
    const button = event.target.closest(".activity-edit-button");
    if (!button) return;

    const item = button.closest(".activity-item");
    const view = item.querySelector(".activity-view");
    const container = item.querySelector(".activity-edit-form");

    if (!activityForm || container.querySelector("form")) return;

    const form = activityForm.cloneNode(true);
    form.removeAttribute("id");
    form.classList.add("activity-inline-edit");

    form.classList.remove("was-validated");
    form.querySelectorAll("input, select, textarea").forEach(field => {
        field.classList.remove("is-invalid");
        field.setCustomValidity("");
    });
    form.querySelectorAll(".invalid-feedback").forEach(feedback => {
        feedback.textContent = "";
    });

    form.querySelectorAll("[id]").forEach(element => element.removeAttribute("id"));

    ["title", "price", "description"].forEach(field => {
        form.elements.namedItem(`activity-${field}`).value = button.dataset[field];
    });

    const categories = {
        "Aventura": "adventure",
        "Cultura": "culture",
        "Gastronomía": "gastronomy",
        "Naturaleza": "nature"
    };

    form.elements.namedItem("element-category").value =
        categories[button.dataset.category] || button.dataset.category;

    form.elements.namedItem("activity-requires-booking").value =
        button.dataset.booking === "true" ? "yes" : "no";

    const imageInput = form.elements.namedItem("image");
    imageInput.required = false;

    const imageControls = document.createElement("div");
    imageControls.className = "activity-image-controls mb-3";

    const removeExistingImageInput = document.createElement("input");
    removeExistingImageInput.type = "hidden";
    removeExistingImageInput.name = "removeImage";
    removeExistingImageInput.value = "false";

    const currentImage = view.querySelector("img");
    if (currentImage) {
        const currentImageContainer = document.createElement("div");
        currentImageContainer.className = "activity-current-image mb-3";

        const currentImageLabel = document.createElement("p");
        currentImageLabel.textContent = "Imagen actual:";

        const currentImagePreview = new Image();
        currentImagePreview.src = currentImage.src;
        currentImagePreview.alt = currentImage.alt;
        currentImagePreview.className = "img-fluid d-block mb-3";
        currentImagePreview.style.maxWidth = "300px";

        const removeExistingImageButton = document.createElement("button");
        removeExistingImageButton.type = "button";
        removeExistingImageButton.className = "btn btn-danger";
        removeExistingImageButton.textContent = "Quitar imagen actual";
        removeExistingImageButton.addEventListener("click", () => {
            currentImageContainer.classList.add("d-none");
            removeExistingImageInput.value = "true";
        });

        currentImageContainer.append(
            currentImageLabel,
            currentImagePreview,
            removeExistingImageButton
        );
        imageControls.appendChild(currentImageContainer);
    }

    const selectedImageContainer = document.createElement("div");
    selectedImageContainer.className = "activity-selected-image d-none mb-3";

    const selectedImageLabel = document.createElement("p");
    selectedImageLabel.textContent = "Imagen seleccionada:";

    const selectedImagePreview = new Image();
    selectedImagePreview.className = "img-fluid d-block mb-3 activity-selected-image-preview";
    selectedImagePreview.alt = "Vista previa de la nueva imagen";
    selectedImagePreview.style.maxWidth = "300px";

    const removeSelectedImageButton = document.createElement("button");
    removeSelectedImageButton.type = "button";
    removeSelectedImageButton.className = "btn btn-danger";
    removeSelectedImageButton.textContent = "Quitar imagen seleccionada";
    removeSelectedImageButton.addEventListener("click", () => {
        clearActivityImagePreview(form);
        imageInput.value = "";
        selectedImageContainer.classList.add("d-none");
    });

    selectedImageContainer.append(
        selectedImageLabel,
        selectedImagePreview,
        removeSelectedImageButton
    );

    imageInput.before(imageControls, selectedImageContainer, removeExistingImageInput);

    imageInput.addEventListener("change", () => {
        clearActivityImagePreview(form);

        const selectedFile = imageInput.files[0];
        if (!selectedFile || !selectedFile.type.startsWith("image/")) {
            selectedImageContainer.classList.add("d-none");
            return;
        }

        selectedImagePreview.src = URL.createObjectURL(selectedFile);
        selectedImageContainer.classList.remove("d-none");
    });

    const destinationId = new URL(activityForm.action).pathname.split("/")[2];
    form.action = `/destinations/${destinationId}/activities/${item.dataset.id}/edit`;
    enableActivityTitleValidation(form);

    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "btn btn-danger ms-2 activity-edit-cancel";
    cancel.textContent = "Cancelar";

    cancel.onclick = () => {
        clearActivityImagePreview(form);
        container.replaceChildren();
        container.classList.add("d-none");
        view.classList.remove("d-none");
    };

    form.querySelector('[type="submit"]').after(cancel);

    container.replaceChildren(form);
    container.classList.remove("d-none");
    container.classList.add("contact");
    view.classList.add("d-none");
});

document.addEventListener("submit", async function(event) {
    const form = event.target;
    if (!form.matches(".activity-inline-edit")) return;

    event.preventDefault();

    const item = form.closest(".activity-item");
    const view = item.querySelector(".activity-view");
    const container = item.querySelector(".activity-edit-form");
    const button = form.querySelector('[type="submit"]');
    const fields = form.querySelectorAll("input, select, textarea");

    form.classList.remove("was-validated");

    fields.forEach(field => {
        field.classList.remove("is-invalid");
        field.setCustomValidity("");

        const feedback = field.nextElementSibling;
        if (feedback?.classList.contains("invalid-feedback")) {
            feedback.textContent = "";
        }

        if (field.required && !field.value.trim()) {
            field.setCustomValidity("Este campo es obligatorio.");
        }

        if (field.type === "file" && field.files.length > 0 &&
            !field.files[0].type.startsWith("image/")) {
            field.setCustomValidity("Selecciona un archivo de imagen valido.");
        }

        if (field.type === "number" && field.value !== "" &&
            (!Number.isFinite(Number(field.value)) || Number(field.value) < 0)) {
            field.setCustomValidity("Introduce un número válido igual o superior a cero.");
        }
    });

    if (!form.checkValidity()) {
        fields.forEach(field => {
            if (!field.checkValidity()) {
                field.classList.add("is-invalid");

                const feedback = field.nextElementSibling;
                if (feedback?.classList.contains("invalid-feedback")) {
                    feedback.textContent = field.validationMessage;
                }
            }
        });

        form.classList.add("was-validated");
        return;
    }

    button.disabled = true;
    button.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Guardando cambios...';

    try {
        const response = await fetch(form.action, {
            method: "POST",
            body: new FormData(form)
        });

        const result = await response.json();

        if (!response.ok) {
            Object.entries(result.fieldErrors || {}).forEach(([name, message]) => {
                const field = form.elements.namedItem(name);
                if (!field) return;

                field.classList.add("is-invalid");

                const feedback = field.nextElementSibling;
                if (feedback?.classList.contains("invalid-feedback")) {
                    feedback.textContent = message;
                }
            });

            throw new Error(result.message || "No se pudo actualizar la actividad.");
        }

        if (!result.activity) {
            throw new Error("El servidor no devolvió la actividad actualizada.");
        }

        const activity = result.activity;
        const editButton = view.querySelector(".activity-edit-button");
        const paragraphs = view.querySelectorAll("p");

        view.querySelector("h5").textContent = activity.title;
        paragraphs[0].textContent = `Descripción: ${activity.description}`;
        paragraphs[1].textContent = `Precio: ${activity.price} €`;
        paragraphs[2].textContent = `Categoría: ${activity.category}`;
        paragraphs[3].textContent = activity.requiresBooking
            ? "Se necesita reserva previa"
            : "No se necesita reserva previa";

        let image = view.querySelector("img");

        if (activity.imageUrl) {
            if (!image) {
                image = document.createElement("img");
                image.style.cssText = "width: 350px; max-width: 100%; margin: 30px 0;";
                paragraphs[0].before(image);
            }

            image.src = activity.imageUrl;
            image.alt = activity.title;
        } else if (image) {
            image.remove();
        }

        Object.assign(editButton.dataset, {
            title: activity.title,
            price: activity.price,
            category: activity.category,
            description: activity.description,
            booking: String(activity.requiresBooking),
            image: activity.imageUrl || ""
        });

        clearActivityImagePreview(form);
        container.replaceChildren();
        container.classList.add("d-none");
        view.classList.remove("d-none");

    } catch (error) {
        console.error("Error al editar la actividad:", error);

        document.getElementById("activityErrorMessage").textContent = error.message;

        bootstrap.Modal.getOrCreateInstance(
            document.getElementById("activityErrorModal")
        ).show();

    } finally {
        button.disabled = false;
        button.textContent = "Guardar";
    }
});
