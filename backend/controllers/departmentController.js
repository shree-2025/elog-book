const db = require('../db');
const bcrypt = require('bcrypt');
const { syncStudentProfile } = require('../utils/userUtils');
const logbookStructureController = require('./logbookStructureController');

const ADMIN_ROLES = ['ADMIN', 'PRINCIPAL', 'ACADEMIC_OFFICE'];

const getRequesterOrganization = async (userId) => {
  const [rows] = await db.query('SELECT organization_id FROM users WHERE id = ?', [userId]);
  return rows[0]?.organization_id || 1;
};

exports.listDepartments = async (req, res) => {
  const requesterId = req.user.id;
  const requesterRole = req.user.role;
  const { search, page, limit } = req.query;

  try {
    if (ADMIN_ROLES.includes(requesterRole)) {
      // Admins see all departments (or filtered by org if found)
      const orgId = req.user.organizationId || null;
      let params = [];
      let whereClauses = [];

      if (orgId) {
        whereClauses.push('d.organization_id = ?');
        params.push(orgId);
      }

      if (search) {
        whereClauses.push('(d.name LIKE ? OR d.code LIKE ?)');
        params.push(`%${search}%`, `%${search}%`);
      }

      const whereSql = whereClauses.length > 0 ? ' WHERE ' + whereClauses.join(' AND ') : '';

      const pageNum = parseInt(page, 10);
      const limitNum = parseInt(limit, 10) || 10;

      if (!isNaN(pageNum) && pageNum > 0) {
        const [countResult] = await db.query('SELECT COUNT(*) as total FROM departments d' + whereSql, params);
        const total = countResult[0].total;

        const offset = (pageNum - 1) * limitNum;
        const querySql = `SELECT d.id, d.name, d.code, d.description, d.hod_id, d.status,
                u.name as hod_name, u.email as hod_email,
                (SELECT COUNT(*) FROM students s WHERE s.department_id = d.id) as student_count,
                (SELECT COUNT(*) FROM faculty f WHERE f.department_id = d.id) as faculty_count
         FROM departments d
         LEFT JOIN users u ON d.hod_id = u.id
         ${whereSql}
         ORDER BY d.name ASC LIMIT ? OFFSET ?`;

        const [rows] = await db.query(querySql, [...params, limitNum, offset]);
        res.json({ data: rows, total });
      } else {
        const querySql = `SELECT d.id, d.name, d.code, d.description, d.hod_id, d.status,
                u.name as hod_name, u.email as hod_email,
                (SELECT COUNT(*) FROM students s WHERE s.department_id = d.id) as student_count,
                (SELECT COUNT(*) FROM faculty f WHERE f.department_id = d.id) as faculty_count
         FROM departments d
         LEFT JOIN users u ON d.hod_id = u.id
         ${whereSql}
         ORDER BY d.name ASC`;
        const [rows] = await db.query(querySql, params);
        res.json(rows);
      }
    } else {
      // Faculty, Students, and HODs see all active departments in their organization
      const orgId = req.user.organizationId || 1;
      let whereClauses = ['d.organization_id = ?'];
      let params = [orgId];

      if (search) {
        whereClauses.push('(d.name LIKE ? OR d.code LIKE ?)');
        params.push(`%${search}%`, `%${search}%`);
      }

      const whereSql = ' WHERE ' + whereClauses.join(' AND ');

      const pageNum = parseInt(page, 10);
      const limitNum = parseInt(limit, 10) || 10;

      if (!isNaN(pageNum) && pageNum > 0) {
        const [countResult] = await db.query('SELECT COUNT(*) as total FROM departments d' + whereSql, params);
        const total = countResult[0].total;

        const offset = (pageNum - 1) * limitNum;
        const querySql = `SELECT d.id, d.name, d.code, d.description, d.hod_id, d.status,
                u.name as hod_name
         FROM departments d
         LEFT JOIN users u ON d.hod_id = u.id
         ${whereSql}
         ORDER BY d.name ASC LIMIT ? OFFSET ?`;

        const [rows] = await db.query(querySql, [...params, limitNum, offset]);
        res.json({ data: rows, total });
      } else {
        const querySql = `SELECT d.id, d.name, d.code, d.description, d.hod_id, d.status,
                u.name as hod_name
         FROM departments d
         LEFT JOIN users u ON d.hod_id = u.id
         ${whereSql}
         ORDER BY d.name ASC`;
        const [rows] = await db.query(querySql, params);
        res.json(rows);
      }
    }
  } catch (error) {
    console.error('listDepartments error', error);
    res.status(500).json({ message: 'Server error' });
  }
};


exports.deleteDepartment = async (req, res) => {
  const { deptId } = req.params;
  const requesterRole = req.user.role;
  if (!ADMIN_ROLES.includes(requesterRole)) {
    return res.status(403).json({ message: 'Only admins can delete departments' });
  }
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('DELETE FROM students WHERE department_id = ?', [deptId]);
    await conn.query('DELETE FROM faculty WHERE department_id = ?', [deptId]);
    await conn.query('DELETE FROM departments WHERE id = ?', [deptId]);
    await conn.commit();
    res.json({ message: 'Department deleted successfully' });
  } catch (error) {
    await conn.rollback();
    console.error('deleteDepartment error', error);
    res.status(500).json({ message: 'Server error' });
  } finally {
    conn.release();
  }

};

exports.updateDepartment = async (req, res) => {
  const { deptId } = req.params;
  const requesterRole = req.user.role;
  if (!ADMIN_ROLES.includes(requesterRole)) {
    return res.status(403).json({ message: 'Only admins can update departments' });
  }

  const { name, code, description, hodId, status } = req.body;

  try {
    const fields = [];
    const params = [];

    if (name !== undefined) { fields.push('name = ?'); params.push(name); }
    if (code !== undefined) {
      fields.push('code = ?');
      params.push(code?.trim() || null);
    }
    if (description !== undefined) { fields.push('description = ?'); params.push(description); }
    if (hodId !== undefined) { 
      fields.push('hod_id = ?'); 
      params.push(hodId || null); 
    }
    if (status !== undefined) {
      if (!['ACTIVE', 'INACTIVE'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status value' });
      }
      fields.push('status = ?');
      params.push(status);
    }

    if (fields.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    if (hodId) {
      const [existingHOD] = await db.query('SELECT name FROM departments WHERE hod_id = ? AND id != ?', [hodId, deptId]);
      if (existingHOD.length > 0) {
        return res.status(400).json({ message: `This faculty is already assigned as HOD for the ${existingHOD[0].name} department.` });
      }
    }

    // Check for duplicate code within the same organization (only if code is not null)
    if (code !== undefined && code?.trim()) {
      const [existingCode] = await db.query(
        'SELECT id, name FROM departments WHERE code = ? AND organization_id = (SELECT organization_id FROM departments WHERE id = ?) AND id != ?',
        [code.trim(), deptId, deptId]
      );
      if (existingCode.length > 0) {
        return res.status(400).json({ message: `Department code '${code}' already exists for the ${existingCode[0].name} department in this organization.` });
      }
    }

    const [oldDeptRows] = await db.query('SELECT hod_id FROM departments WHERE id = ?', [deptId]);
    const oldHodId = oldDeptRows[0]?.hod_id;

    params.push(deptId);
    await db.query(`UPDATE departments SET ${fields.join(', ')} WHERE id = ?`, params);

    // If a new HOD is assigned, update their user role to HOD
    if (hodId && String(hodId) !== String(oldHodId)) {
      await db.query('UPDATE users SET role = "HOD" WHERE id = ?', [hodId]);
    }

    if (oldHodId && (!hodId || String(hodId) !== String(oldHodId))) {
      const [stillHOD] = await db.query('SELECT id FROM departments WHERE hod_id = ?', [oldHodId]);
      if (stillHOD.length === 0) {
        await db.query('UPDATE users SET role = "FACULTY" WHERE id = ?', [oldHodId]);
      }
    }

    res.json({ message: 'Department updated successfully' });
  } catch (error) {
    console.error('updateDepartment error', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.createDepartment = async (req, res) => {
  try {
    if (!ADMIN_ROLES.includes(req.user.role)) {
      return res.status(403).json({ message: 'Only organization admins can create departments' });
    }

    const { name, code, description, hodId, organizationId } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ message: 'Department name is required' });
    }

    // Determine organization: use provided value, or from JWT, or default to 1
    let targetOrganizationId = organizationId;
    if (!targetOrganizationId) {
      targetOrganizationId = req.user.organizationId || null;
    }
    if (!targetOrganizationId) {
      // Single-tenant fallback: get the first organization from the organizations table if it exists,
      // otherwise use 1 as a default
      try {
        const [orgRows] = await db.query('SELECT id FROM organizations LIMIT 1');
        targetOrganizationId = orgRows[0]?.id || 1;
      } catch {
        targetOrganizationId = 1;
      }
    }

    // If HOD is assigned during creation, check if already HOD elsewhere
    if (hodId) {
      const [existingHOD] = await db.query('SELECT name FROM departments WHERE hod_id = ?', [hodId]);
      if (existingHOD.length > 0) {
        return res.status(400).json({ message: `This faculty is already assigned as HOD for the ${existingHOD[0].name} department.` });
      }
    }

    const [result] = await db.query(
      `INSERT INTO departments (organization_id, name, code, hod_id, description)
       VALUES (?, ?, ?, ?, ?)`,
      [
        targetOrganizationId,
        name.trim(),
        code?.trim() || null,
        hodId || null,
        description?.trim() || null
      ]
    );

    const deptId = result.insertId;

    // Seed default logbook sections and activities
    await logbookStructureController.seedDefaultSections(targetOrganizationId, deptId);

    // If HOD is assigned during creation, sync their user record
    if (hodId) {
      await db.query(
        'UPDATE users SET role = "HOD" WHERE id = ?',
        [hodId]
      );
    }

    return res.status(201).json({
      id: deptId,
      organizationId: targetOrganizationId,
      name: name.trim(),
      code: code?.trim() || null,
      hodId: hodId || null,
      description: description?.trim() || null
    });
  } catch (error) {
    console.error('Failed to create department', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        message: 'Department name or code already exists for this organization'
      });
    }
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.listFaculty = async (req, res) => {
  const requesterId = req.user.id;
  const requesterRole = req.user.role;
  const { deptId } = req.params;

  try {
    // Access:
    // - ADMIN can view any dept faculty
    // - HOD can view faculty only for their dept
    if (!ADMIN_ROLES.includes(requesterRole)) {
      const [hodDept] = await db.query('SELECT id FROM departments WHERE hod_id = ?', [requesterId]);
      if (!hodDept.length || Number(hodDept[0].id) !== Number(deptId)) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    const [faculty] = await db.query(
      `SELECT u.id, u.name, u.email, u.role, u.status
       FROM users u
       JOIN faculty f ON f.user_id = u.id
       WHERE f.department_id = ? AND u.status != 'SUSPENDED'
       ORDER BY u.created_at DESC`,
      [deptId]
    );

    res.json(faculty);
  } catch (error) {
    console.error('listFaculty error', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Assign an EXISTING user to a department (does not create a new user)
exports.assignExistingUser = async (req, res) => {
  const { deptId } = req.params;
  const { userId, role = 'FACULTY' } = req.body;
  const requesterRole = req.user.role;

  if (!userId) {
    return res.status(400).json({ message: 'userId is required' });
  }
  if (!['FACULTY', 'HOD', 'COORDINATOR'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role. Must be FACULTY, HOD, or COORDINATOR' });
  }
  if (!['ADMIN', 'PRINCIPAL', 'ACADEMIC_OFFICE', 'HOD'].includes(requesterRole)) {
    return res.status(403).json({ message: 'Access denied' });
  }

  try {
    // Verify the target user exists
    const [userRows] = await db.query('SELECT id, name, email, role FROM users WHERE id = ?', [userId]);
    if (!userRows.length) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Verify the department exists
    const [deptRows] = await db.query('SELECT id, organization_id FROM departments WHERE id = ?', [deptId]);
    if (!deptRows.length) {
      return res.status(404).json({ message: 'Department not found' });
    }
    const orgId = deptRows[0].organization_id;

    // Check if already a member in faculty or students
    const [existing] = await db.query(
      `SELECT id FROM ${role === 'STUDENT' ? 'students' : 'faculty'} WHERE user_id = ? AND department_id = ?`,
      [userId, deptId]
    );

    if (existing.length) {
      // Already assigned
    } else {
      // Find existing designation from another department if any
      const [existingFaculty] = await db.query('SELECT designation FROM faculty WHERE user_id = ? LIMIT 1', [userId]);
      const existingDesignation = existingFaculty.length ? existingFaculty[0].designation : (role === 'HOD' ? 'Professor' : 'Assistant Professor');

      // Insert new membership
      await db.query(
        `INSERT INTO faculty (organization_id, admin_id, department_id, user_id, designation, is_active, created_at)
           VALUES (?, ?, ?, ?, ?, 1, NOW())`,
        [orgId, req.user.id, deptId, userId, existingDesignation]
      );
    }

    // If assigned as HOD, update the department's hod_id
    if (role === 'HOD') {
      const [existingHOD] = await db.query('SELECT name FROM departments WHERE hod_id = ? AND id != ?', [userId, deptId]);
      if (existingHOD.length > 0) {
        return res.status(400).json({ message: `This faculty is already assigned as HOD for the ${existingHOD[0].name} department.` });
      }

      const [oldDeptRows] = await db.query('SELECT hod_id FROM departments WHERE id = ?', [deptId]);
      const oldHodId = oldDeptRows[0]?.hod_id;

      await db.query('UPDATE departments SET hod_id = ? WHERE id = ?', [userId, deptId]);

      if (oldHodId && String(userId) !== String(oldHodId)) {
        const [stillHOD] = await db.query('SELECT id FROM departments WHERE hod_id = ?', [oldHodId]);
        if (stillHOD.length === 0) {
          await db.query('UPDATE users SET role = "FACULTY" WHERE id = ?', [oldHodId]);
        }
      }
    }

    // CRITICAL: Sync the user's role AND department name string in the users table
    const [deptInfo] = await db.query('SELECT name FROM departments WHERE id = ?', [deptId]);
    const deptName = deptInfo[0]?.name || '';

    await db.query(
      'UPDATE users SET role = ? WHERE id = ?',
      [role, userId]
    );

    res.json({ message: `User assigned to department as ${role} successfully` });
  } catch (error) {
    console.error('assignExistingUser error', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.createFaculty = async (req, res) => {
  const { deptId } = req.params;
  const { name, email, role = 'FACULTY', phone } = req.body;
  const requesterId = req.user.id;
  const requesterRole = req.user.role;

  if (!name?.trim() || !email?.trim()) {
    return res.status(400).json({ message: 'Name and email are required' });
  }

  if (!['FACULTY', 'COORDINATOR', 'HOD'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role for faculty creation' });
  }

  try {
    const [membership] = await db.query(
      `SELECT u.role as member_role, f.organization_id
       FROM faculty f
       JOIN users u ON f.user_id = u.id
       WHERE f.user_id = ? AND f.department_id = ? AND u.role IN ('HOD','COORDINATOR')`,
      [requesterId, deptId]
    );

    if (!membership.length && requesterRole !== 'ADMIN' && requesterRole !== 'PRINCIPAL' && requesterRole !== 'ACADEMIC_OFFICE') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const orgId = membership[0]?.organization_id;

    const tempPassword = 'TempPass123!';
    const hashed = await bcrypt.hash(tempPassword, 10);

    await db.beginTransaction();

    const [deptInfo] = await db.query('SELECT name FROM departments WHERE id = ?', [deptId]);
    const deptName = deptInfo[0]?.name || '';

    const [userResult] = await db.query(
      `INSERT INTO users (name, email, password, role, phone, is_password_changed, organization_id, created_at)
       VALUES (?, ?, ?, ?, ?, FALSE, ?, NOW())`,
      [name.trim(), email.trim(), hashed, role, phone || null, orgId]
    );

    await db.query(
      `INSERT INTO faculty (organization_id, admin_id, department_id, user_id, designation, is_active, created_at)
       VALUES (?, ?, ?, ?, ?, TRUE, NOW())`,
      [orgId, req.user.id, deptId, userResult.insertId, role === 'HOD' ? 'Professor' : 'Assistant Professor']
    );

    if (role === 'HOD') {
      await db.query('UPDATE departments SET hod_id = ? WHERE id = ?', [userResult.insertId, deptId]);
    }

    await db.commit();

    res.status(201).json({
      id: userResult.insertId,
      name: name.trim(),
      email: email.trim(),
      role,
      phone: phone || null,
      temporaryPassword: tempPassword
    });
  } catch (error) {
    await db.rollback();
    console.error('createFaculty error', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Email already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateFaculty = async (req, res) => {
  const { deptId, userId } = req.params;
  const { role, status } = req.body;
  const requesterId = req.user.id;
  const requesterRole = req.user.role;

  try {
    const [membership] = await db.query(
      `SELECT u.role as member_role, f.organization_id
       FROM faculty f
       JOIN users u ON f.user_id = u.id
       WHERE f.user_id = ? AND f.department_id = ? AND u.role IN ('HOD','COORDINATOR')`,
      [requesterId, deptId]
    );

    if (!membership.length && requesterRole !== 'ADMIN' && requesterRole !== 'PRINCIPAL' && requesterRole !== 'ACADEMIC_OFFICE') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const orgId = membership[0]?.organization_id;

    const updates = [];
    const params = [];

    if (role && ['FACULTY', 'COORDINATOR', 'HOD'].includes(role)) {
      updates.push('role = ?');
      params.push(role);
    }
    if (status !== undefined) {
      updates.push('status = ?');
      params.push(status);
    }

    if (updates.length > 0) {
      params.push(userId);
      await db.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
    }

    if (role === 'HOD') {
      const [existingHOD] = await db.query('SELECT name FROM departments WHERE hod_id = ? AND id != ?', [userId, deptId]);
      if (existingHOD.length > 0) {
        return res.status(400).json({ message: `This faculty is already assigned as HOD for the ${existingHOD[0].name} department.` });
      }

      const [oldDeptRows] = await db.query('SELECT hod_id FROM departments WHERE id = ?', [deptId]);
      const oldHodId = oldDeptRows[0]?.hod_id;

      await db.query('UPDATE departments SET hod_id = ? WHERE id = ?', [userId, deptId]);

      if (oldHodId && String(userId) !== String(oldHodId)) {
        const [stillHOD] = await db.query('SELECT id FROM departments WHERE hod_id = ?', [oldHodId]);
        if (stillHOD.length === 0) {
          await db.query('UPDATE users SET role = "FACULTY" WHERE id = ?', [oldHodId]);
        }
      }
    }

    res.json({ message: 'Faculty updated successfully' });
  } catch (error) {
    console.error('updateFaculty error', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.removeFaculty = async (req, res) => {
  const { deptId, userId } = req.params;
  const requesterId = req.user.id;
  const requesterRole = req.user.role;

  try {
    const [membership] = await db.query(
      `SELECT u.role as member_role, f.organization_id
       FROM faculty f
       JOIN users u ON f.user_id = u.id
       WHERE f.user_id = ? AND f.department_id = ? AND u.role IN ('HOD','COORDINATOR')`,
      [requesterId, deptId]
    );

    if (!membership.length && requesterRole !== 'ADMIN' && requesterRole !== 'PRINCIPAL' && requesterRole !== 'ACADEMIC_OFFICE') {
      return res.status(403).json({ message: 'Access denied' });
    }

    await db.beginTransaction();

    await db.query('UPDATE users SET status = "SUSPENDED" WHERE id = ?', [userId]);
    await db.query('DELETE FROM faculty WHERE user_id = ? AND department_id = ?', [userId, deptId]);
    await db.query('UPDATE departments SET hod_id = NULL WHERE hod_id = ?', [userId]);

    await db.commit();

    res.json({ message: 'Faculty removed successfully' });
  } catch (error) {
    await db.rollback();
    console.error('removeFaculty error', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.listStudents = async (req, res) => {
  const { deptId } = req.params;
  const requesterId = req.user.id;
  const requesterRole = req.user.role;

  try {
    // Check access based on role
    let hasAccess = false;
    if (requesterRole === 'ADMIN') {
      hasAccess = true;
    } else if (requesterRole === 'HOD') {
      const [hodDept] = await db.query('SELECT id FROM departments WHERE hod_id = ?', [requesterId]);
      hasAccess = hodDept.length && Number(hodDept[0].id) === Number(deptId);
    } else if (requesterRole === 'FACULTY') {
      const [faculty] = await db.query('SELECT department_id FROM faculty WHERE user_id = ?', [requesterId]);
      hasAccess = faculty.length && Number(faculty[0].department_id) === Number(deptId);
    }

    if (!hasAccess) {
      return res.status(403).json({ message: 'Access denied' });
    }

    let query = `SELECT u.id, u.name, u.email, u.status,
                        s.batch as batch,
                        s.faculty_id as facultyId,
                        m.name as facultyName,
                        m.name as mentorName,
                        d.name as departmentName,
                        (SELECT COUNT(*) FROM logs l WHERE l.student_id = u.id) as totalLogs,
                        (SELECT COUNT(*) FROM logs l WHERE l.student_id = u.id AND l.status = 'APPROVED') as approvedLogs,
                        (SELECT COUNT(*) FROM logs l WHERE l.student_id = u.id AND l.status LIKE '%PENDING%') as pendingLogs
                 FROM users u
                 JOIN students s ON s.user_id = u.id
                 LEFT JOIN users m ON m.id = s.faculty_id
                 LEFT JOIN departments d ON d.id = s.department_id
                 WHERE s.department_id = ?`;
    const params = [deptId];

    const [students] = await db.query(query, params);
    res.json(students);
  } catch (error) {
    console.error('listStudents error', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.createStudent = async (req, res) => {
  const { deptId } = req.params;
    let { name, email, batch, mentorId } = req.body;
    const requesterId = req.user.id;
    const requesterRole = req.user.role;

    // Auto-assign Faculty/HOD as mentor if they create a student and mentorId is missing
    if (!mentorId) {
      if (['FACULTY', 'HOD', 'COORDINATOR'].includes(requesterRole)) {
        mentorId = requesterId;
      }
    }

    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({ message: 'Name and email are required' });
    }

    try {
      const [membership] = await db.query(
        `SELECT u.role as member_role, f.organization_id
         FROM faculty f
         JOIN users u ON f.user_id = u.id
         WHERE f.user_id = ? AND f.department_id = ? AND u.role IN ('FACULTY','COORDINATOR','HOD')`,
        [requesterId, deptId]
      );

      if (!membership.length && !['ADMIN', 'PRINCIPAL', 'ACADEMIC_OFFICE', 'FACULTY', 'HOD', 'COORDINATOR'].includes(requesterRole)) {
        return res.status(403).json({ message: 'Access denied' });
      }

      // Determine orgId: from membership, or look up via department membership
      let orgId = membership[0]?.organization_id;
      if (!orgId) {
        orgId = await getRequesterOrganization(requesterId);
      }

      if (mentorId) {
        const [mentorCheck] = await db.query(
          `SELECT 1 FROM faculty WHERE user_id = ? AND department_id = ?`,
          [mentorId, deptId]
        );
        if (!mentorCheck.length) {
          return res.status(400).json({ message: 'Mentor must belong to the same department' });
        }
      }

      const tempPassword = 'StudentTemp123!';
      const hashed = await bcrypt.hash(tempPassword, 10);

      const conn = await db.getConnection();
      try {
        await conn.beginTransaction();

        const [deptInfo] = await conn.query('SELECT name FROM departments WHERE id = ?', [deptId]);
        const deptName = deptInfo[0]?.name || '';

        const [userResult] = await conn.query(
          `INSERT INTO users (name, email, password, role, is_password_changed, organization_id, created_at)
           VALUES (?, ?, ?, 'STUDENT', FALSE, ?, NOW())`,
          [name.trim(), email.trim(), hashed, orgId]
        );

        await syncStudentProfile(userResult.insertId, orgId, {
          facultyId: mentorId,
          batch
        });

        // syncStudentProfile already adds to students table

        await conn.commit();

        res.status(201).json({
          id: userResult.insertId,
          name: name.trim(),
          email: email.trim(),
          batch: batch || null,
          mentorId: mentorId || null,
          temporaryPassword: tempPassword
        });
    } catch (txError) {
      try {
        await conn.rollback();
      } catch (rollbackError) {
        console.error('createStudent rollback error', rollbackError);
      }
      throw txError;
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error('createStudent error', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Email already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateStudent = async (req, res) => {
  const { deptId, studentId } = req.params;
  const { status, mentorId, batch } = req.body;
  const requesterId = req.user.id;
  const requesterRole = req.user.role;

  try {
    const [membership] = await db.query(
      `SELECT u.role as member_role, f.organization_id
       FROM faculty f
       JOIN users u ON f.user_id = u.id
       WHERE f.user_id = ? AND f.department_id = ? AND u.role IN ('FACULTY','COORDINATOR','HOD')`,
      [requesterId, deptId]
    );

    if (!membership.length && requesterRole !== 'ADMIN' && requesterRole !== 'PRINCIPAL' && requesterRole !== 'ACADEMIC_OFFICE') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updates = [];
    const params = [];

    if (status !== undefined) {
      updates.push('status = ?');
      params.push(status);
    }

    const hasStudentProfileUpdates = batch !== undefined;

    if (updates.length === 0 && !hasStudentProfileUpdates && mentorId === undefined) {
      return res.status(400).json({ message: 'No valid fields to update' });
    }

    if (updates.length > 0) {
      params.push(studentId);
      await db.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
    }

    // Persist student-only profile fields
    if (hasStudentProfileUpdates || mentorId !== undefined) {
      const orgId = membership[0]?.organization_id || (await getRequesterOrganization(requesterId)) || 1;
      await syncStudentProfile(studentId, orgId, {
        batch,
        facultyId: mentorId
      });
    }

    if (mentorId !== undefined) {
      if (mentorId) {
        const [mentorCheck] = await db.query(
          `SELECT 1 FROM faculty WHERE user_id = ? AND department_id = ?`,
          [mentorId, deptId]
        );
        if (!mentorCheck.length) {
          return res.status(400).json({ message: 'Mentor must belong to the same department' });
        }
      }
      // Mentor update is handled via syncStudentProfile facultyId
    }

    res.json({ message: 'Student updated successfully' });
  } catch (error) {
    console.error('updateStudent error', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.removeStudent = async (req, res) => {
  const { deptId, studentId } = req.params;
  const requesterId = req.user.id;
  const requesterRole = req.user.role;

  try {
    const [membership] = await db.query(
      `SELECT u.role as member_role, f.organization_id
       FROM faculty f
       JOIN users u ON f.user_id = u.id
       WHERE f.user_id = ? AND f.department_id = ? AND u.role IN ('FACULTY','COORDINATOR','HOD')`,
      [requesterId, deptId]
    );

    if (!membership.length && requesterRole !== 'ADMIN' && requesterRole !== 'PRINCIPAL' && requesterRole !== 'ACADEMIC_OFFICE') {
      return res.status(403).json({ message: 'Access denied' });
    }

    await db.beginTransaction();

    await db.query('UPDATE users SET status = "SUSPENDED" WHERE id = ?', [studentId]);
    await db.query('DELETE FROM students WHERE user_id = ? AND department_id = ?', [studentId, deptId]);

    await db.commit();

    res.json({ message: 'Student removed successfully' });
  } catch (error) {
    await db.rollback();
    console.error('removeStudent error', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getDepartmentDetails = async (req, res) => {
  const { deptId } = req.params;
  const requesterRole = req.user.role;
  const requesterId = req.user.id;

  try {
    // 1. Fetch Department Info
    const [deptRows] = await db.query(
      `SELECT d.id, d.name, d.code, d.description, u.name as hod_name, u.email as hod_email
       FROM departments d
       LEFT JOIN users u ON d.hod_id = u.id
       WHERE d.id = ?`,
      [deptId]
    );

    if (!deptRows.length) {
      return res.status(404).json({ message: 'Department not found' });
    }

    const dept = deptRows[0];

    // 2. Fetch Faculty List
    const [faculty] = await db.query(
      `SELECT u.id, u.name, u.email, u.role
       FROM users u
       JOIN faculty f ON f.user_id = u.id
       WHERE f.department_id = ? AND u.status != 'SUSPENDED'
       ORDER BY u.name ASC`,
      [deptId]
    );

    // 2.5 Fetch Student List
    const [students] = await db.query(
      `SELECT u.id, u.name, u.email, u.role, s.batch
       FROM users u
       JOIN students s ON s.user_id = u.id
       WHERE s.department_id = ? AND u.status != 'SUSPENDED'
       ORDER BY u.name ASC`,
      [deptId]
    );

    // 3. Fetch Stats
    // Student & Faculty Counts
    const [[{ student_count }]] = await db.query('SELECT COUNT(*) as student_count FROM students WHERE department_id = ?', [deptId]);
    const [[{ faculty_count }]] = await db.query('SELECT COUNT(*) as faculty_count FROM faculty WHERE department_id = ?', [deptId]);

    // Log Stats
    const [logStats] = await db.query(`
      SELECT 
        log_type,
        COUNT(*) as total,
        SUM(CASE WHEN status LIKE 'PENDING%' THEN 1 ELSE 0 END) as pending
      FROM logs 
      WHERE department_id = ?
      GROUP BY log_type
    `, [deptId]);

    const [[{ section_count }]] = await db.query('SELECT COUNT(*) as section_count FROM log_sections WHERE department_id = ?', [deptId]);
    const [[{ activity_count }]] = await db.query('SELECT COUNT(*) as activity_count FROM log_activities la JOIN log_sections ls ON la.section_id = ls.id WHERE ls.department_id = ?', [deptId]);

    // Format stats for frontend
    const stats = {
      students: student_count,
      faculty: faculty_count,
      sections: section_count,
      activities: activity_count,
      logs: { total: 0, pending: 0 },
      synopsis: { total: 0, pending: 0 },
      thesis: { total: 0, pending: 0 }
    };

    logStats.forEach(s => {
      const type = (s.log_type || 'LOG').toLowerCase();
      if (stats[type]) {
        stats[type].total = s.total;
        stats[type].pending = Number(s.pending) || 0;
      } else if (type === 'log') {
        stats.logs.total = s.total;
        stats.logs.pending = Number(s.pending) || 0;
      }
    });

    res.json({
      department: dept,
      faculty,
      students,
      stats
    });
  } catch (error) {
    console.error('getDepartmentDetails error', error);
    res.status(500).json({ message: 'Server error' });
  }
};
