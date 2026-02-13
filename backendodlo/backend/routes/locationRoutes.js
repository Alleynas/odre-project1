// backend/routes/locationRoutes.js
import { Router } from 'express';
import { 
    detectLocation, 
    getCountries, 
    getCountryByCode 
} from '../controller/locationController.js';

const router = Router();

router.get('/detect', detectLocation);
router.get('/countries', getCountries);
router.get('/country/:code', getCountryByCode);

export default router;