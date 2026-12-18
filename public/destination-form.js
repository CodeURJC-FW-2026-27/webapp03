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
    } else if (field.name === "description" &&
        (value.length < 3 || value.length > 500)) {
        message = "La descripción debe tener entre 3 y 500 caracteres";
    }

    showError(field, message);
    return message === "";
}

nameInput.addEventListener("input", () => {
    validateField(nameInput);
});

form.addEventListener("submit", (event) => {
    let valid = true;

    for (const fieldName of fields) {
        const field = form.elements.namedItem(fieldName);

        if (!validateField(field)) {
            valid = false;
        }
    }

    if (!valid) {
        event.preventDefault();
    }
});