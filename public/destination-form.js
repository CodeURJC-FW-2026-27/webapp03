const form = document.getElementById("destination-form");
const nameInput = form.elements.namedItem("name");

const fields = [
    "name",
    "country",
    "continent",
    "priceRange",
    "recommendedSeason",
    "description",
    "image"
];

function showError(field, message) {
    let feedback = document.getElementById(field.name + "-error");

    if (!feedback) {
        feedback = document.createElement("div");
        feedback.id = field.name + "-error";
        feedback.className = "invalid-feedback";
        field.after(feedback);
    }

    feedback.textContent = message;
    field.classList.toggle("is-invalid", message !== "");
}

function validateField(field) {
    const value = field.value.trim();
    let message = "";

    if (field.required && value === "") {
        message = "Este campo es obligatorio";
    } else if (field.name === "name" && !/^\p{Lu}/u.test(value)) {
        message = "El nombre debe comenzar con mayúscula";
    } else if (field.name === "country" || field.name === "continent") {
        if (!/^\p{Lu}/u.test(value)) {
            message = "Debe comenzar con mayúscula";
        } else if (value.length < 3 || value.length > 50) {
            message = "Debe tener entre 3 y 50 caracteres";
        }
    } else if (field.name === "description" &&
        (value.length < 3 || value.length > 500)) {
        message = "La descripción debe tener entre 3 y 500 caracteres";
    } else if (field.name === "image" && field.files.length > 0) {
        if (!field.files[0].type.startsWith("image/")) {
            message = "Debes seleccionar una imagen";
        }
    }

    showError(field, message);
    return message === "";
}

async function validateName() {
    if (!validateField(nameInput)) {
        return false;
    }

    const name = nameInput.value.trim();
    const id = form.dataset.destinationId;

    try {
        const response = await fetch(
            "/api/destinations/check-name?name=" +
            encodeURIComponent(name) + "&id=" + encodeURIComponent(id)
        );

        if (!response.ok) {
            throw new Error("Request failed");
        }

        const data = await response.json();

        if (nameInput.value.trim() !== name) {
            return false;
        }

        if (data.exists) {
            showError(nameInput, "El destino ya existe");
            return false;
        }

        showError(nameInput, "");
        return true;

    } catch (error) {
        if (nameInput.value.trim() === name) {
            showError(nameInput, "No se pudo comprobar el nombre");
        }
        return false;
    }
}

nameInput.addEventListener("input", validateName);

const spinner = document.getElementById("destination-spinner");
const submitButton = form.querySelector('input[type="submit"]');
const errorModal = new bootstrap.Modal(
    document.getElementById("destination-error-modal")
);
const errorMessage = document.getElementById("destination-error-message");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    let valid = true;

    for (const fieldName of fields) {
        const field = form.elements.namedItem(fieldName);

        if (!validateField(field)) {
            valid = false;
        }
    }

    if (!valid) {
        return;
    }

    submitButton.disabled = true;
    spinner.classList.remove("d-none");

    try {
        if (!await validateName()) {
            return;
        }

        const formData = new FormData(form);

        const response = await fetch(form.action, {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (response.ok) {
            window.location.href = data.detailUrl;
        } else {
            errorMessage.textContent = data.error;
            errorModal.show();
        }

    } catch (error) {
        errorMessage.textContent = "No se pudo guardar el destino";
        errorModal.show();

    } finally {
        spinner.classList.add("d-none");
        submitButton.disabled = false;
    }
});