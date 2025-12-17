import express from 'express';
import {
	getDomains,
	getQuestions,
	submitTest,
	getFeedback,
	getCourses,
	getBadges
} from '../../controllers/advanced/advancedTestController.js';

const router = express.Router();

router.get('/domains', getDomains);
router.get('/questions', getQuestions);
router.post('/submit', submitTest);
router.get('/feedback/:resultId', getFeedback);
router.get('/courses', getCourses);
router.get('/badges/:userId', getBadges);

export default router;
