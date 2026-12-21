const imageInput = document.getElementById("image-input");
const imagePreview = document.getElementById("image-preview");
const previewContainer = document.getElementById("image-preview-container");
const removeImage = document.getElementById("remove-image");
const removeExistingImage = document.getElementById("remove-existing-image");
const dropZone = document.getElementById("image-drop-zone");

let previewUrl = "";

function updateImagePreview() {
    if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        previewUrl = "";
    }

    imagePreview.removeAttribute("src");
    previewContainer.classList.add("d-none");

    const file = imageInput.files[0];

    if (file && file.type.startsWith("image/")) {
        previewUrl = URL.createObjectURL(file);
        imagePreview.src = previewUrl;
        previewContainer.classList.remove("d-none");
    }

    validateField(imageInput);
}

imageInput.addEventListener("change", updateImagePreview);

removeImage.addEventListener("click", () => {
    imageInput.value = "";
    updateImagePreview();
});

if (removeExistingImage) {
    removeExistingImage.addEventListener("click", () => {
        document.getElementById("existing-image-container").classList.add("d-none");
        document.getElementById("remove-existing-image-input").value = "true";
    });
}

dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
});

dropZone.addEventListener("drop", (event) => {
    event.preventDefault();

    if (event.dataTransfer.files.length > 0) {
        const transfer = new DataTransfer();
        transfer.items.add(event.dataTransfer.files[0]);

        imageInput.files = transfer.files;
        updateImagePreview();
    }
});