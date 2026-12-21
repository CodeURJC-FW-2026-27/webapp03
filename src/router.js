import express from 'express';
import multer from 'multer';
import fs from 'node:fs/promises';
import { ObjectId } from 'mongodb';

import * as travel from './travel.js';

const router = express.Router();
export default router;

const upload = multer({ dest: travel.UPLOADS_FOLDER });
const displayValues = {
    economical: 'Económico',
    medium: 'Medio',
    high: 'Alto',
    luxury: 'Lujo',
    winter: 'Invierno',
    spring: 'Primavera',
    summer: 'Verano',
    autumn: 'Otoño',
    adventure: 'Aventura',
    culture: 'Cultura',
    gastronomy: 'Gastronomía',
    nature: 'Naturaleza'
};

const priceRangeOptions = [
    { value: '', label: 'Todos' },
    { value: 'economical', label: 'Económico' },
    { value: 'medium', label: 'Medio' },
    { value: 'high', label: 'Alto' },
    { value: 'luxury', label: 'Lujo' }
];
const destinationsPerPage = 6;

const getDestinationFilters = (query) => {
    const search = String(query.search || '').trim();
    const priceRange = typeof query.priceRange === 'string'
        && priceRangeOptions.some((option) => option.value === query.priceRange && option.value)
        ? query.priceRange
        : '';

    return { search, priceRange };
};

const formatValue = (value) => {
    const normalized = String(value || '').toLocaleLowerCase('es');
    if (Object.hasOwn(displayValues, normalized)) return displayValues[normalized];
    return normalized.charAt(0).toLocaleUpperCase('es') + normalized.slice(1);
};

const formatDestination = (destination) => ({
    ...destination,
    priceRange: formatValue(destination.priceRange),
    recommendedSeason: formatValue(destination.recommendedSeason),
    activities: (destination.activities || []).map(activity => ({
        ...activity,
        category: formatValue(activity.category)
    }))
});

const renderNotice = (res, status, title, message, actionUrl, actionLabel, extra = {}) => {
    return res.status(status).render('notice', {
        title,
        message,
        actionUrl,
        actionLabel,
        isError: status >= 400,
        ...extra
    });
};

const renderDestinationDetail = async (req, res) => {
    if (!ObjectId.isValid(req.params.id)) {
        return renderNotice(res, 404, 'Destino no encontrado', 'No existe ese destino.', '/', 'Volver al inicio');
    }

    const destination = await travel.getDestination(req.params.id);
    if (!destination) {
        return renderNotice(res, 404, 'Destino no encontrado', 'No existe ese destino.', '/', 'Volver al inicio');
    }

    res.render('detail_page', { destination: formatDestination(destination) });
};

const renderIndex = async (req, res) => {
    const currentPage = Math.max(1, parseInt(req.query.page) || 1);
    const { search, priceRange } = getDestinationFilters(req.query);
    const totalDestinations = await travel.countDestinations(search, priceRange);
    const totalPages = Math.ceil(totalDestinations / destinationsPerPage);
    const destinations = await travel.getDestinations(
        currentPage,
        destinationsPerPage,
        search,
        priceRange
    );
    const categories = priceRangeOptions.map((option) => {
        const categoryParams = new URLSearchParams();
        if (option.value) categoryParams.set('priceRange', option.value);
        if (search) categoryParams.set('search', search);
        const categoryQuery = categoryParams.toString();

        return {
            ...option,
            active: option.value === priceRange,
            url: categoryQuery ? `/?${categoryQuery}` : '/'
        };
    });

    res.render('index', {
        destinations: destinations.map(formatDestination),
        currentPage,
        categories,
        priceRange,
        search,
        hasNext: currentPage < totalPages,
        nextPage: currentPage + 1
    });
};

router.get('/', renderIndex);
router.get('/index.html', renderIndex);
router.get('/api/destinations', async (req, res, next) => {
    const page = Number(req.query.page);
    if (!Number.isInteger(page) || page < 1) {
        return res.status(400).json({ error: 'La página solicitada no es válida.' });
    }

    const { search, priceRange } = getDestinationFilters(req.query);
    const totalDestinations = await travel.countDestinations(search, priceRange);
    const destinations = await travel.getDestinations(
        page,
        destinationsPerPage,
        search,
        priceRange
    );

    res.render('partials/destination_cards', {
        destinations: destinations.map(formatDestination)
    }, (error, html) => {
        if (error) return next(error);

        res.json({
            html,
            hasMore: page * destinationsPerPage < totalDestinations
        });
    });
});

router.get('/new_element.html', (_req, res) => res.render('new_element'));
router.get('/api/destinations/check-name', async (req, res) => {
    const name = String(req.query.name || '').trim();
    const id = String(req.query.id || '');

    const destination = await travel.getDestinationByName(name);

    res.json({
        exists: destination !== null &&
            destination._id.toString() !== id
    });
});

const createDestination = async (req, res) => {
    const isEditing = req.params.id !== undefined;
    const shouldRemoveExistingImage = isEditing &&
        !req.file &&
        req.body.removeImage === 'true';
    let previousDestination = null;

    if (isEditing) {
        if (!ObjectId.isValid(req.params.id)) {
            if (req.file) await fs.rm(req.file.path, { force: true });
            return res.status(404).json({ error: 'Destino no encontrado' });
        }

        previousDestination = await travel.getDestination(req.params.id);

        if (!previousDestination) {
            if (req.file) await fs.rm(req.file.path, { force: true });
            return res.status(404).json({ error: 'Destino no encontrado' });
        }
    }

    const destination = {
        name: String(req.body.name || '').trim(),
        country: String(req.body.country || '').trim(),
        continent: String(req.body.continent || '').trim(),
        priceRange: String(req.body.priceRange || ''),
        recommendedSeason: String(req.body.recommendedSeason || ''),
        description: String(req.body.description || '').trim()
    };

    const errors = [];

    if (!destination.name) {
        errors.push('El nombre del destino es obligatorio.');
    } else {
        if (!/^\p{Lu}/u.test(destination.name)) {
            errors.push('El nombre debe comenzar con una letra mayúscula.');
        }

        const existingDestination = await travel.getDestinationByName(destination.name);

        if (existingDestination &&
            existingDestination._id.toString() !== req.params.id) {
            errors.push('Ya existe un destino con ese nombre.');
        }
    }

    if (!destination.country) {
        errors.push('El país es obligatorio.');
    } else {
        if (!/^\p{Lu}/u.test(destination.country)) {
            errors.push('El país debe comenzar con una letra mayúscula.');
        }
        if (destination.country.length < 3 || destination.country.length > 50) {
            errors.push('El país debe tener entre 3 y 50 caracteres.');
        }
    }

    if (!destination.continent) {
        errors.push('El continente es obligatorio.');
    } else {
        if (!/^\p{Lu}/u.test(destination.continent)) {
            errors.push('El continente debe comenzar con una letra mayúscula.');
        }
        if (destination.continent.length < 3 || destination.continent.length > 50) {
            errors.push('El continente debe tener entre 3 y 50 caracteres.');
        }
    }

    const validPriceRanges = ['economical', 'medium', 'high', 'luxury'];
    const validSeasons = ['winter', 'spring', 'summer', 'autumn'];

    if (!validPriceRanges.includes(destination.priceRange)) {
        errors.push('Selecciona un rango de precio válido.');
    }

    if (!validSeasons.includes(destination.recommendedSeason)) {
        errors.push('Selecciona una época recomendada válida.');
    }

    if (destination.description.length < 3 || destination.description.length > 500) {
        errors.push('La descripción debe tener entre 3 y 500 caracteres.');
    }

    if (!req.file && !isEditing) {
        errors.push('Selecciona una imagen.');
    }

    if (errors.length) {
        if (req.file) await fs.rm(req.file.path, { force: true });

        return res.status(400).json({
            error: errors.join(' ')
        });
    }

    if (req.file) {
        destination.imageFilename = req.file.filename;
        destination.imageUrl = `/uploads/${req.file.filename}`;
    } else if (shouldRemoveExistingImage) {
        destination.imageFilename = '';
        destination.imageUrl = '';
    }

    if (isEditing) {
        await travel.updateDestination(req.params.id, destination);

        if ((req.file || shouldRemoveExistingImage) && previousDestination.imageFilename) {
            await fs.rm(
                `${travel.UPLOADS_FOLDER}/${previousDestination.imageFilename}`,
                { force: true }
            );
        }

        return res.json({
            detailUrl: `/destinations/${req.params.id}`
        });
    }

    destination.activities = [];
    const result = await travel.addDestination(destination);

    return res.status(201).json({
        detailUrl: `/destinations/${result.insertedId.toString()}`
    });
};

router.post('/destinations/new', upload.single('image'), createDestination);
router.post('/destinations/:id/edit', upload.single('image'), createDestination);

router.get('/destinations/:id/created', async (req, res) => {
    if (!ObjectId.isValid(req.params.id)) {
        return renderNotice(res, 404, 'Destino no encontrado', 'No existe ese destino.', '/', 'Volver al inicio');
    }

    const destination = await travel.getDestination(req.params.id);
    if (!destination) {
        return renderNotice(res, 404, 'Destino no encontrado', 'No existe ese destino.', '/', 'Volver al inicio');
    }

    return renderNotice(
        res,
        200,
        'Destino creado correctamente',
        `${destination.name} se ha añadido a SuperTrip.`,
        '/',
        'Volver al inicio',
        {
            detailUrl: `/destinations/${destination._id}`,
            detailLabel: 'Ver destino'
        }
    );
});

router.get('/destinations/:id', renderDestinationDetail);
router.get('/destinations/:id/edit', async (req, res) => {
    if (!ObjectId.isValid(req.params.id)) {
        return renderNotice(res, 404, 'Destino no encontrado', 'No existe ese destino.', '/', 'Volver al inicio');
    }

    const destination = await travel.getDestination(req.params.id);

    if (!destination) {
        return renderNotice(res, 404, 'Destino no encontrado', 'No existe ese destino.', '/', 'Volver al inicio');
    }

    res.render('new_element', {
        destination,
        isEconomical: formatValue(destination.priceRange) === 'Económico',
        isMedium: formatValue(destination.priceRange) === 'Medio',
        isHigh: formatValue(destination.priceRange) === 'Alto',
        isLuxury: formatValue(destination.priceRange) === 'Lujo',
        isWinter: formatValue(destination.recommendedSeason) === 'Invierno',
        isSpring: formatValue(destination.recommendedSeason) === 'Primavera',
        isSummer: formatValue(destination.recommendedSeason) === 'Verano',
        isAutumn: formatValue(destination.recommendedSeason) === 'Otoño'
    });
});

router.delete('/destinations/:id', async (req, res) => {
    if (!ObjectId.isValid(req.params.id)) {
        return res.status(404).json({
            error: "Identificador de destino no válido"
        });
    }

    const destination = await travel.deleteDestination(req.params.id);

    if (!destination) {
        return res.status(404).json({
            error: "El destino no existe"
        });
    }

    if (destination.imageFilename) {
        await fs.rm(
            `${travel.UPLOADS_FOLDER}/${destination.imageFilename}`,
            { force: true }
        );
    }

    return res.sendStatus(204);
});

router.get('/destinations/:id/image', async (req, res) => {
    const destination = await travel.getDestination(req.params.id);
    res.download(travel.UPLOADS_FOLDER + '/' + destination.imageFilename);
});

const saveActivity = async (req, res) => {
    const isEditing = req.params.activityId !== undefined;
    let previousActivity = null;
    if (!ObjectId.isValid(req.params.id)) {
    if (req.file) {
        await fs.rm(req.file.path, { force: true });
    }

    if (!isEditing) {
        return res.status(404).json({
            message: "No existe ese destino."
        });
    }

    return renderNotice(
        res, 404, 'Destino no encontrado',
        'No existe ese destino.', '/', 'Volver al inicio'
    );
}

const destination = await travel.getDestination(req.params.id);

if (!destination) {
    if (req.file) {
        await fs.rm(req.file.path, { force: true });
    }

    if (!isEditing) {
        return res.status(404).json({
            message: "No existe ese destino."
        });
    }

    return renderNotice(
        res, 404, 'Destino no encontrado',
        'No existe ese destino.', '/', 'Volver al inicio'
    );
}

        if (isEditing) {
        if (ObjectId.isValid(req.params.activityId)) {
            previousActivity = await travel.getActivity(
                req.params.id,
                req.params.activityId
            );
        }

        if (!previousActivity) {
            if (req.file) {
                await fs.rm(req.file.path, { force: true });
            }

            return renderNotice(
                res, 404, 'Actividad no encontrada',
                'No existe esa actividad en este destino.',
                `/destinations/${req.params.id}`, 'Volver al destino'
            );
        }
    }

    const activity = {
    _id: isEditing ? previousActivity._id : new ObjectId(),
    title: String(req.body['activity-title'] || '').trim(),
    description: String(req.body['activity-description'] || '').trim(),
    price: Number(req.body['activity-price']),
    category: String(req.body['element-category'] || ''),
    requiresBooking: req.body['activity-requires-booking'] === 'yes',
    imageFilename: req.file
        ? req.file.filename
        : previousActivity?.imageFilename || '',
    imageUrl: req.file
        ? `/uploads/${req.file.filename}`
        : previousActivity?.imageUrl || ''
};

const fieldErrors = {};

if (!activity.title) {
    fieldErrors["activity-title"] = "El título es obligatorio.";
} else if (await travel.activityTitleExists(
    req.params.id,
    activity.title,
    req.params.activityId
)) {
    fieldErrors["activity-title"] = "Ya existe una actividad con ese título.";
}

if (!activity.description) {
    fieldErrors["activity-description"] = "La descripción es obligatoria.";
}

if (
    !String(req.body["activity-price"] || "").trim() ||
    !Number.isFinite(activity.price) ||
    activity.price < 0
) {
    fieldErrors["activity-price"] = "Introduce un precio válido.";
}

if (!["adventure", "culture", "gastronomy", "nature"].includes(activity.category)) {
    fieldErrors["element-category"] = "Selecciona una categoría válida.";
}

if (!["yes", "no"].includes(req.body["activity-requires-booking"])) {
    fieldErrors["activity-requires-booking"] = "Selecciona si requiere reserva.";
}

if (!isEditing && !req.file) {
    fieldErrors["image"] = "Selecciona una imagen.";
}

const errors = Object.values(fieldErrors);

if (errors.length > 0) {
    if (req.file) {
        await fs.rm(req.file.path, { force: true });
    }

    if (!isEditing) {
        return res.status(400).json({
            message: "Revisa los campos del formulario.",
            fieldErrors
        });
    }

    return renderNotice(
        res,
        400,
        "No se pudo actualizar la actividad",
        errors.join(" "),
        `/destinations/${req.params.id}`,
        "Volver al destino"
    );
}

if (isEditing) {
    const result = await travel.updateActivity(
        req.params.id,
        req.params.activityId,
        activity
    );

    if (result.matchedCount === 0) {
        if (req.file) {
            await fs.rm(req.file.path, { force: true });
        }

        return renderNotice(
            res, 404, 'Actividad no encontrada',
            'La actividad ya no está disponible.',
            `/destinations/${req.params.id}`, 'Volver al destino'
        );
    }

    if (req.file && previousActivity.imageFilename) {
        await fs.rm(
            `${travel.UPLOADS_FOLDER}/${previousActivity.imageFilename}`,
            { force: true }
        );
    }
} else {
    await travel.addActivity(req.params.id, activity);

    return res.status(201).json({
    message: "Actividad creada correctamente",
    activity: {
        ...activity,
        category: formatValue(activity.category)
    }
    });
}


return renderNotice(
    res,
    200,
    'Actividad actualizada',
    'Los cambios se han guardado correctamente.',
    `/destinations/${req.params.id}`,
    'Volver al destino'
);
};

router.post('/destinations/:id/activities/new', upload.single('image'), saveActivity);
router.post('/destinations/:id/activities/:activityId/edit', upload.single('image'), saveActivity);

router.post('/destinations/:id/activities/:activityId/delete', async (req, res) => {
    const { id, activityId } = req.params;

    if (!ObjectId.isValid(id) || !ObjectId.isValid(activityId)) {
        return res.status(404).json({
            error: 'Los identificadores no son válidos.'
        });
    }

    const activity = await travel.getActivity(id, activityId);

    if (!activity) {
        return res.status(404).json({
            error: 'No existe esa actividad en este destino.'
        });
    }

    const result = await travel.deleteActivity(id, activityId);

    if (result.modifiedCount === 0) {
        return res.status(404).json({
            error: 'La actividad ya no está disponible.'
        });
    }

    if (activity.imageFilename) {
        await fs.rm(
            `${travel.UPLOADS_FOLDER}/${activity.imageFilename}`,
            { force: true }
        );
    }

    return res.sendStatus(204);
});

router.get('/destinations/:id/activities/:activityId/edit', async (req, res) => {
    const { id, activityId } = req.params;

    if (!ObjectId.isValid(id) || !ObjectId.isValid(activityId)) {
        return renderNotice(
            res, 404, 'Actividad no encontrada',
            'Los identificadores no son válidos.',
            '/', 'Volver al inicio'
        );
    }

    const activity = await travel.getActivity(id, activityId);

    if (!activity) {
        return renderNotice(
            res, 404, 'Actividad no encontrada',
            'No existe esa actividad en este destino.',
            `/destinations/${id}`, 'Volver al destino'
        );
    }

    const category = formatValue(activity.category).toLocaleUpperCase('es');

    return res.render('edit_activity', {
        destination: { _id: id },
        activity,
        isAdventure: category === 'AVENTURA',
        isCulture: category === 'CULTURA',
        isGastronomy: category === 'GASTRONOMÍA',
        isNature: category === 'NATURALEZA'
    });
});