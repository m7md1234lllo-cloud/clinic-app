import * as SQLite from 'expo-sqlite';

let _db: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!_db) {
    _db = await SQLite.openDatabaseAsync('clinic.db');
    await _db.execAsync('PRAGMA journal_mode = WAL;');
    await initDb(_db);
  }
  return _db;
}

async function initDb(db: SQLite.SQLiteDatabase) {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS clinic_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      clinic_name TEXT DEFAULT 'عيادة د. عبد القادر',
      header_text TEXT DEFAULT 'عيادة طبية متخصصة',
      footer_text TEXT DEFAULT 'نتمنى لكم دوام الصحة والعافية',
      clinic_phone TEXT,
      clinic_address TEXT,
      clinic_email TEXT
    );

    CREATE TABLE IF NOT EXISTS patients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      age INTEGER,
      gender TEXT,
      phone TEXT,
      national_id TEXT,
      address TEXT,
      blood_type TEXT,
      allergies TEXT,
      chronic_diseases TEXT,
      current_medications TEXT,
      notes TEXT,
      created_date TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS doctors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      specialization TEXT,
      phone TEXT,
      notes TEXT,
      created_date TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS visits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      doctor_id INTEGER,
      visit_date TEXT DEFAULT (datetime('now')),
      symptoms TEXT,
      vital_signs TEXT,
      diagnosis TEXT,
      treatment TEXT,
      prescriptions TEXT,
      lab_tests TEXT,
      notes TEXT,
      total_cost REAL DEFAULT 0,
      paid_amount REAL DEFAULT 0,
      next_visit_date TEXT,
      FOREIGN KEY (patient_id) REFERENCES patients(id),
      FOREIGN KEY (doctor_id) REFERENCES doctors(id)
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER,
      doctor_id INTEGER,
      appointment_date TEXT,
      appointment_time TEXT,
      reason TEXT,
      notes TEXT,
      status TEXT DEFAULT 'مجدول',
      created_date TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (patient_id) REFERENCES patients(id),
      FOREIGN KEY (doctor_id) REFERENCES doctors(id)
    );
  `);

  // Insert default settings if not exist
  const settings = await db.getFirstAsync('SELECT id FROM clinic_settings LIMIT 1');
  if (!settings) {
    await db.runAsync(
      `INSERT INTO clinic_settings (clinic_name, header_text, footer_text) VALUES (?, ?, ?)`,
      ['عيادة د. عبد القادر', 'عيادة طبية متخصصة', 'نتمنى لكم دوام الصحة والعافية']
    );
  }
}

// ============ PATIENTS ============

export async function getPatients() {
  const db = await getDb();
  return await db.getAllAsync<any>(`
    SELECT p.*,
      COALESCE(SUM(v.total_cost), 0) as total_charges,
      COALESCE(SUM(v.paid_amount), 0) as total_paid,
      COALESCE(SUM(CASE WHEN v.total_cost > v.paid_amount THEN v.total_cost - v.paid_amount ELSE 0 END), 0) as total_debt,
      COALESCE(SUM(CASE WHEN v.paid_amount > v.total_cost THEN v.paid_amount - v.total_cost ELSE 0 END), 0) as total_profit
    FROM patients p
    LEFT JOIN visits v ON p.id = v.patient_id
    GROUP BY p.id
    ORDER BY p.created_date DESC
  `);
}

export async function searchPatients(q: string) {
  const db = await getDb();
  const term = `%${q}%`;
  return await db.getAllAsync<any>(`
    SELECT p.*,
      COALESCE(SUM(CASE WHEN v.total_cost > v.paid_amount THEN v.total_cost - v.paid_amount ELSE 0 END), 0) as total_debt
    FROM patients p
    LEFT JOIN visits v ON p.id = v.patient_id
    WHERE p.name LIKE ? OR p.phone LIKE ? OR p.national_id LIKE ?
    GROUP BY p.id
    ORDER BY p.name
  `, [term, term, term]);
}

export async function getPatient(id: number) {
  const db = await getDb();
  return await db.getFirstAsync<any>(`
    SELECT p.*,
      COALESCE(SUM(v.total_cost), 0) as total_charges,
      COALESCE(SUM(v.paid_amount), 0) as total_paid,
      COALESCE(SUM(CASE WHEN v.total_cost > v.paid_amount THEN v.total_cost - v.paid_amount ELSE 0 END), 0) as total_debt,
      COALESCE(SUM(CASE WHEN v.paid_amount > v.total_cost THEN v.paid_amount - v.total_cost ELSE 0 END), 0) as total_profit
    FROM patients p
    LEFT JOIN visits v ON p.id = v.patient_id
    WHERE p.id = ?
    GROUP BY p.id
  `, [id]);
}

export async function createPatient(data: any) {
  const db = await getDb();
  const r = await db.runAsync(
    `INSERT INTO patients (name, age, gender, phone, national_id, address, blood_type, allergies, chronic_diseases, current_medications, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [data.name, data.age||null, data.gender||null, data.phone||null, data.national_id||null,
     data.address||null, data.blood_type||null, data.allergies||null,
     data.chronic_diseases||null, data.current_medications||null, data.notes||null]
  );
  return r.lastInsertRowId;
}

export async function updatePatient(id: number, data: any) {
  const db = await getDb();
  await db.runAsync(
    `UPDATE patients SET name=?, age=?, gender=?, phone=?, national_id=?, address=?, blood_type=?, allergies=?, chronic_diseases=?, current_medications=?, notes=? WHERE id=?`,
    [data.name, data.age||null, data.gender||null, data.phone||null, data.national_id||null,
     data.address||null, data.blood_type||null, data.allergies||null,
     data.chronic_diseases||null, data.current_medications||null, data.notes||null, id]
  );
}

export async function deletePatient(id: number) {
  const db = await getDb();
  await db.runAsync('DELETE FROM visits WHERE patient_id = ?', [id]);
  await db.runAsync('DELETE FROM patients WHERE id = ?', [id]);
}

// ============ VISITS ============

export async function getVisits(patientId: number) {
  const db = await getDb();
  return await db.getAllAsync<any>(`
    SELECT v.*, d.name as doctor_name
    FROM visits v
    LEFT JOIN doctors d ON v.doctor_id = d.id
    WHERE v.patient_id = ?
    ORDER BY v.visit_date DESC
  `, [patientId]);
}

export async function createVisit(data: any) {
  const db = await getDb();
  const r = await db.runAsync(
    `INSERT INTO visits (patient_id, doctor_id, visit_date, symptoms, vital_signs, diagnosis, treatment, prescriptions, lab_tests, notes, total_cost, paid_amount, next_visit_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [data.patient_id, data.doctor_id||null, data.visit_date||new Date().toISOString(),
     data.symptoms||null, data.vital_signs||null, data.diagnosis||null,
     data.treatment||null, data.prescriptions||null, data.lab_tests||null,
     data.notes||null, parseFloat(data.total_cost)||0, parseFloat(data.paid_amount)||0,
     data.next_visit_date||null]
  );
  return r.lastInsertRowId;
}

// ============ DOCTORS ============

export async function getDoctors() {
  const db = await getDb();
  return await db.getAllAsync<any>('SELECT * FROM doctors ORDER BY name');
}

export async function createDoctor(data: any) {
  const db = await getDb();
  const r = await db.runAsync(
    'INSERT INTO doctors (name, specialization, phone, notes) VALUES (?, ?, ?, ?)',
    [data.name, data.specialization||null, data.phone||null, data.notes||null]
  );
  return r.lastInsertRowId;
}

export async function deleteDoctor(id: number) {
  const db = await getDb();
  await db.runAsync('DELETE FROM doctors WHERE id = ?', [id]);
}

// ============ APPOINTMENTS ============

export async function getAppointments() {
  const db = await getDb();
  return await db.getAllAsync<any>(`
    SELECT a.*, p.name as patient_name, p.phone as patient_phone, d.name as doctor_name
    FROM appointments a
    LEFT JOIN patients p ON a.patient_id = p.id
    LEFT JOIN doctors d ON a.doctor_id = d.id
    ORDER BY a.appointment_date DESC, a.appointment_time DESC
  `);
}

export async function createAppointment(data: any) {
  const db = await getDb();
  const r = await db.runAsync(
    'INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, reason, notes, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [data.patient_id||null, data.doctor_id||null, data.appointment_date,
     data.appointment_time||null, data.reason||null, data.notes||null, 'مجدول']
  );
  return r.lastInsertRowId;
}

export async function updateAppointmentStatus(id: number, status: string) {
  const db = await getDb();
  await db.runAsync('UPDATE appointments SET status = ? WHERE id = ?', [status, id]);
}

export async function deleteAppointment(id: number) {
  const db = await getDb();
  await db.runAsync('DELETE FROM appointments WHERE id = ?', [id]);
}

// ============ DASHBOARD STATS ============

export async function getDashboardStats() {
  const db = await getDb();
  const stats = await db.getFirstAsync<any>(`
    SELECT
      (SELECT COUNT(*) FROM patients) as total_patients,
      (SELECT COUNT(*) FROM visits) as total_visits,
      COALESCE(SUM(v.total_cost), 0) as total_revenue,
      COALESCE(SUM(v.paid_amount), 0) as total_collected,
      COALESCE(SUM(CASE WHEN v.total_cost > v.paid_amount THEN v.total_cost - v.paid_amount ELSE 0 END), 0) as total_debt,
      COALESCE(SUM(CASE WHEN v.paid_amount > v.total_cost THEN v.paid_amount - v.total_cost ELSE 0 END), 0) as total_profit
    FROM visits v
  `);

  const todayVisits = await db.getFirstAsync<any>(`
    SELECT COALESCE(SUM(paid_amount), 0) as today_revenue
    FROM visits WHERE DATE(visit_date) = DATE('now')
  `);

  const todayAppointments = await db.getFirstAsync<any>(`
    SELECT COUNT(*) as count FROM appointments
    WHERE appointment_date = DATE('now') AND status = 'مجدول'
  `);

  return {
    ...stats,
    today_revenue: todayVisits?.today_revenue || 0,
    today_appointments: todayAppointments?.count || 0,
  };
}

// ============ SETTINGS ============

export async function getSettings() {
  const db = await getDb();
  return await db.getFirstAsync<any>('SELECT * FROM clinic_settings LIMIT 1');
}

export async function updateSettings(data: any) {
  const db = await getDb();
  await db.runAsync(
    `UPDATE clinic_settings SET clinic_name=?, header_text=?, footer_text=?, clinic_phone=?, clinic_address=?, clinic_email=?`,
    [data.clinic_name, data.header_text, data.footer_text, data.clinic_phone||null, data.clinic_address||null, data.clinic_email||null]
  );
}
