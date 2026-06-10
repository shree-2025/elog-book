const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');
const { verifyToken } = require('../middleware/Auth/authMiddleware');

router.get('/', verifyToken, departmentController.listDepartments);
router.get('/:deptId/details', verifyToken, departmentController.getDepartmentDetails);
router.post('/', verifyToken, departmentController.createDepartment);
router.patch('/:deptId', verifyToken, departmentController.updateDepartment);
router.delete('/:deptId', verifyToken, departmentController.deleteDepartment);
router.post('/:deptId/assign', verifyToken, departmentController.assignExistingUser);

router.get('/:deptId/faculty', verifyToken, departmentController.listFaculty);
router.post('/:deptId/faculty', verifyToken, departmentController.createFaculty);
router.patch('/:deptId/faculty/:userId', verifyToken, departmentController.updateFaculty);
router.delete('/:deptId/faculty/:userId', verifyToken, departmentController.removeFaculty);

router.get('/:deptId/students', verifyToken, departmentController.listStudents);
router.post('/:deptId/students', verifyToken, departmentController.createStudent);
router.patch('/:deptId/students/:studentId', verifyToken, departmentController.updateStudent);
router.delete('/:deptId/students/:studentId', verifyToken, departmentController.removeStudent);

module.exports = router;
