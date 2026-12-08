package com.smartq.hospital.service;

import com.smartq.hospital.model.entity.*;
import com.smartq.hospital.model.enums.*;
import com.smartq.hospital.repository.*;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DataSeederService implements CommandLineRunner {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final DoctorRepository doctorRepository;
    private final ReceptionistRepository receptionistRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final QueueTokenRepository queueTokenRepository;
    private final NotificationRepository notificationRepository;
    private final HospitalSettingsRepository settingsRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeederService(
        UserRepository userRepository,
        DepartmentRepository departmentRepository,
        DoctorRepository doctorRepository,
        ReceptionistRepository receptionistRepository,
        PatientRepository patientRepository,
        AppointmentRepository appointmentRepository,
        QueueTokenRepository queueTokenRepository,
        NotificationRepository notificationRepository,
        HospitalSettingsRepository settingsRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.doctorRepository = doctorRepository;
        this.receptionistRepository = receptionistRepository;
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
        this.queueTokenRepository = queueTokenRepository;
        this.notificationRepository = notificationRepository;
        this.settingsRepository = settingsRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (departmentRepository.count() == 0) {
            seedAllData();
        }
    }

    @Transactional
    public void resetDemoData() {
        notificationRepository.deleteAll();
        queueTokenRepository.deleteAll();
        appointmentRepository.deleteAll();
        patientRepository.deleteAll();
        receptionistRepository.deleteAll();
        doctorRepository.deleteAll();
        departmentRepository.deleteAll();
        userRepository.deleteAll();
        settingsRepository.deleteAll();
        seedAllData();
    }

    private void seedAllData() {
        String today = LocalDate.now().toString();
        Instant now = Instant.now();
        String demoHash = passwordEncoder.encode("Demo@123");

        // 1. Settings
        HospitalSettingsEntity settings = new HospitalSettingsEntity();
        settings.setId(1L);
        settings.setHospitalName("SmartQ Care Multi-Specialty Hospital");
        settings.setHospitalCode("SQH-BLR-01");
        settings.setAddress("42 Residency Road, Bengaluru, Karnataka 560025");
        settings.setPhone("+91 80 4123 8900");
        settings.setEmail("care@smartqhospital.in");
        settings.setDefaultConsultationMinutes(10);
        settings.setEnableQueueAlerts(true);
        settings.setEnableAppointmentReminders(true);
        settings.setAllowWalkInTokens(true);
        settings.setMaxTokensPerDoctor(60);
        settingsRepository.save(settings);

        // 2. Departments
        List<DepartmentEntity> departments = List.of(
            dept("dept-1", "GM", "General Medicine", "Comprehensive primary care, fever, lifestyle disorders, and general health checkups.", "Stethoscope"),
            dept("dept-2", "CD", "Cardiology", "Heart care, hypertension management, ECG diagnostics, and preventive cardiology.", "HeartPulse"),
            dept("dept-3", "OR", "Orthopedics", "Bone, joint, spine, sports injury care, and post-fracture rehabilitation.", "Bone"),
            dept("dept-4", "DM", "Dermatology", "Clinical dermatology, skin allergy treatment, and hair and nail care.", "Sparkles"),
            dept("dept-5", "PD", "Pediatrics", "Dedicated child wellness, immunization schedules, and pediatric consultations.", "Baby"),
            dept("dept-6", "EN", "ENT", "Ear, nose, throat, sinus diagnostics, and audiology consultation.", "Ear")
        );
        departmentRepository.saveAll(departments);

        // 3. Doctors
        List<DoctorEntity> doctors = List.of(
            doc("doc-1", "Dr. Ravi Kumar", "doctor@hospital.com", "+91 98401 11201", "MD Internal Medicine", "14 Years Experience", "dept-1", "General Medicine", "09:00 AM – 01:30 PM", DoctorAvailability.AVAILABLE, "Mon,Tue,Wed,Thu,Fri,Sat", "01:30 PM – 02:30 PM", "OPD-101"),
            doc("doc-2", "Dr. Sneha Iyer", "sneha.iyer@hospital.com", "+91 98401 11202", "MBBS, DNB Family Medicine", "9 Years Experience", "dept-1", "General Medicine", "02:00 PM – 06:00 PM", DoctorAvailability.AVAILABLE, "Mon,Tue,Wed,Thu,Fri", "04:00 PM – 04:20 PM", "OPD-102"),
            doc("doc-3", "Dr. Priya Sharma", "priya.sharma@hospital.com", "+91 98401 11203", "DM Cardiology", "16 Years Experience", "dept-2", "Cardiology", "09:30 AM – 02:00 PM", DoctorAvailability.AVAILABLE, "Mon,Tue,Thu,Fri,Sat", "01:00 PM – 01:30 PM", "OPD-201"),
            doc("doc-4", "Dr. Vikramaditya Rao", "vikram.rao@hospital.com", "+91 98401 11204", "MD Interventional Cardiology", "12 Years Experience", "dept-2", "Cardiology", "03:00 PM – 06:30 PM", DoctorAvailability.ON_BREAK, "Mon,Wed,Fri,Sat", "04:30 PM – 05:00 PM", "OPD-202"),
            doc("doc-5", "Dr. Arun Kumar", "arun.kumar@hospital.com", "+91 98401 11205", "MS Orthopedics", "15 Years Experience", "dept-3", "Orthopedics", "10:00 AM – 03:00 PM", DoctorAvailability.AVAILABLE, "Mon,Tue,Wed,Thu,Fri,Sat", "01:00 PM – 01:45 PM", "OPD-301"),
            doc("doc-6", "Dr. Deepak Kulkarni", "deepak.kulkarni@hospital.com", "+91 98401 11206", "DNB Spine & Joint Surgery", "11 Years Experience", "dept-3", "Orthopedics", "04:00 PM – 07:00 PM", DoctorAvailability.AVAILABLE, "Tue,Thu,Sat", "05:30 PM – 05:45 PM", "OPD-302"),
            doc("doc-7", "Dr. Meena Devi", "meena.devi@hospital.com", "+91 98401 11207", "MD Dermatology & Venereology", "10 Years Experience", "dept-4", "Dermatology", "09:00 AM – 01:00 PM", DoctorAvailability.AVAILABLE, "Mon,Tue,Wed,Fri,Sat", "11:30 AM – 11:45 AM", "OPD-401"),
            doc("doc-8", "Dr. Karthik Raj", "karthik.raj@hospital.com", "+91 98401 11208", "MD Pediatrics & Neonatology", "13 Years Experience", "dept-5", "Pediatrics", "09:30 AM – 02:30 PM", DoctorAvailability.AVAILABLE, "Mon,Tue,Wed,Thu,Fri,Sat", "01:00 PM – 01:30 PM", "OPD-501"),
            doc("doc-9", "Dr. Ananya Chatterjee", "ananya.c@hospital.com", "+91 98401 11209", "DCH Child Health Specialist", "8 Years Experience", "dept-5", "Pediatrics", "03:30 PM – 07:00 PM", DoctorAvailability.UNAVAILABLE, "Mon,Wed,Thu,Fri", "05:00 PM – 05:20 PM", "OPD-502"),
            doc("doc-10", "Dr. Rajeshwari Menon", "rajeshwari.menon@hospital.com", "+91 98401 11210", "MS Otorhinolaryngology (ENT)", "12 Years Experience", "dept-6", "ENT", "10:00 AM – 03:30 PM", DoctorAvailability.AVAILABLE, "Mon,Tue,Wed,Thu,Sat", "01:15 PM – 01:45 PM", "OPD-601")
        );
        doctorRepository.saveAll(doctors);

        // 4. Receptionists
        List<ReceptionistEntity> receptionists = List.of(
            rec("rec-1", "REC-001", "Kavitha Nair", "reception@hospital.com", "+91 98450 20101", "Main OPD Counter 1", "Morning (08:00 AM – 04:00 PM)", true),
            rec("rec-2", "REC-002", "Suresh Deshmukh", "suresh.d@hospital.com", "+91 98450 20102", "Main OPD Counter 2", "Morning (08:00 AM – 04:00 PM)", true),
            rec("rec-3", "REC-003", "Pooja Joshi", "pooja.j@hospital.com", "+91 98450 20103", "Cardiology & Ortho Wing", "Evening (12:00 PM – 08:00 PM)", true),
            rec("rec-4", "REC-004", "Manish Tiwari", "manish.t@hospital.com", "+91 98450 20104", "Pediatrics Desk", "Morning (08:30 AM – 04:30 PM)", true),
            rec("rec-5", "REC-005", "Divya Krishnan", "divya.k@hospital.com", "+91 98450 20105", "Express Registration Desk", "Evening (01:00 PM – 09:00 PM)", false)
        );
        receptionistRepository.saveAll(receptionists);

        // 5. Patients
        List<PatientEntity> patients = List.of(
            pat("pat-1", "PAT-1001", "Arun Verma", "patient@hospital.com", "+91 98765 43210", "Male", "1993-06-14", dayOffset(-45)),
            pat("pat-2", "PAT-1002", "Lakshmi Narayanan", "lakshmi.n@example.com", "+91 98765 43211", "Female", "1988-02-20", dayOffset(-30)),
            pat("pat-3", "PAT-1003", "Rohan Malhotra", "rohan.m@example.com", "+91 98765 43212", "Male", "1995-11-05", dayOffset(-25)),
            pat("pat-4", "PAT-1004", "Geeta Subramanian", "geeta.s@example.com", "+91 98765 43213", "Female", "1961-09-18", dayOffset(-20)),
            pat("pat-5", "PAT-1005", "Siddharth Bansal", "siddharth.b@example.com", "+91 98765 43214", "Male", "1990-04-12", dayOffset(-18)),
            pat("pat-6", "PAT-1006", "Neha Kulkarni", "neha.k@example.com", "+91 98765 43215", "Female", "1997-08-29", dayOffset(-16)),
            pat("pat-7", "PAT-1007", "Harishchandra Patel", "harish.p@example.com", "+91 98765 43216", "Male", "1957-12-03", dayOffset(-14)),
            pat("pat-8", "PAT-1008", "Anjali Deshpande", "anjali.d@example.com", "+91 98765 43217", "Female", "1992-01-25", dayOffset(-12)),
            pat("pat-9", "PAT-1009", "Vivek Hegde", "vivek.h@example.com", "+91 98765 43218", "Male", "1984-07-09", dayOffset(-10)),
            pat("pat-10", "PAT-1010", "Shalini Reddy", "shalini.r@example.com", "+91 98765 43219", "Female", "1999-03-17", dayOffset(-9)),
            pat("pat-11", "PAT-1011", "Prakash Jha", "prakash.j@example.com", "+91 98765 43220", "Male", "1978-10-22", dayOffset(-8)),
            pat("pat-12", "PAT-1012", "Kavya Venkatesh", "kavya.v@example.com", "+91 98765 43221", "Female", "2016-05-11", dayOffset(-7)),
            pat("pat-13", "PAT-1013", "Mohit Agarwal", "mohit.a@example.com", "+91 98765 43222", "Male", "1989-11-30", dayOffset(-5)),
            pat("pat-14", "PAT-1014", "Sunita Choudhary", "sunita.c@example.com", "+91 98765 43223", "Female", "1973-04-06", dayOffset(-4)),
            pat("pat-15", "PAT-1015", "Nikhil Menon", "nikhil.m@example.com", "+91 98765 43224", "Male", "1994-09-14", dayOffset(-3)),
            pat("pat-16", "PAT-1016", "Ritika Sen", "ritika.s@example.com", "+91 98765 43225", "Female", "2001-01-19", dayOffset(-2)),
            pat("pat-17", "PAT-1017", "Gaurav Sharma", "gaurav.s@example.com", "+91 98765 43226", "Male", "1982-06-28", dayOffset(-1)),
            pat("pat-18", "PAT-1018", "Padma Venkataraman", "padma.v@example.com", "+91 98765 43227", "Female", "1965-08-02", today),
            pat("pat-19", "PAT-1019", "Tarun Bhatia", "tarun.b@example.com", "+91 98765 43228", "Male", "1991-12-15", today),
            pat("pat-20", "PAT-1020", "Meera Krishnan", "meera.k@example.com", "+91 98765 43229", "Female", "1986-03-08", today)
        );
        patientRepository.saveAll(patients);

        // 6. Demo Auth Users
        userRepository.saveAll(List.of(
            user("usr-pat-1", "Arun Verma", "patient@hospital.com", "+91 98765 43210", Role.PATIENT, "pat-1", demoHash),
            user("usr-rec-1", "Kavitha Nair", "reception@hospital.com", "+91 98450 20101", Role.RECEPTIONIST, "rec-1", demoHash),
            user("usr-doc-1", "Dr. Ravi Kumar", "doctor@hospital.com", "+91 98401 11201", Role.DOCTOR, "doc-1", demoHash),
            user("usr-adm-1", "Dr. Arvind Krishnan", "admin@hospital.com", "+91 98400 00001", Role.ADMIN, "adm-1", demoHash)
        ));

        // 7. Appointments
        appointmentRepository.saveAll(List.of(
            apt("APT-2041", "pat-1", "Arun Verma", "doc-3", "Dr. Priya Sharma", "dept-2", "Cardiology", dayOffset(2), "10:30 AM", "Routine cardiac follow-up", AppointmentStatus.CONFIRMED, now.minus(1440, ChronoUnit.MINUTES)),
            apt("APT-2042", "pat-1", "Arun Verma", "doc-1", "Dr. Ravi Kumar", "dept-1", "General Medicine", today, "11:00 AM", "Seasonal fever and checkup", AppointmentStatus.CHECKED_IN, now.minus(360, ChronoUnit.MINUTES)),
            apt("APT-2043", "pat-1", "Arun Verma", "doc-5", "Dr. Arun Kumar", "dept-3", "Orthopedics", dayOffset(-5), "11:30 AM", "Knee pain assessment", AppointmentStatus.COMPLETED, now.minus(7200, ChronoUnit.MINUTES)),
            apt("APT-2044", "pat-2", "Lakshmi Narayanan", "doc-1", "Dr. Ravi Kumar", "dept-1", "General Medicine", today, "09:30 AM", "General consultation", AppointmentStatus.CHECKED_IN, now.minus(300, ChronoUnit.MINUTES)),
            apt("APT-2045", "pat-4", "Geeta Subramanian", "doc-3", "Dr. Priya Sharma", "dept-2", "Cardiology", today, "10:00 AM", "Blood pressure review", AppointmentStatus.CONFIRMED, now.minus(240, ChronoUnit.MINUTES)),
            apt("APT-2046", "pat-6", "Neha Kulkarni", "doc-7", "Dr. Meena Devi", "dept-4", "Dermatology", today, "11:30 AM", "Skin rash evaluation", AppointmentStatus.CONFIRMED, now.minus(210, ChronoUnit.MINUTES)),
            apt("APT-2047", "pat-12", "Kavya Venkatesh", "doc-8", "Dr. Karthik Raj", "dept-5", "Pediatrics", today, "12:00 PM", "Annual pediatric checkup", AppointmentStatus.CONFIRMED, now.minus(180, ChronoUnit.MINUTES)),
            apt("APT-2048", "pat-9", "Vivek Hegde", "doc-10", "Dr. Rajeshwari Menon", "dept-6", "ENT", dayOffset(1), "10:00 AM", "Sinus congestion follow-up", AppointmentStatus.CONFIRMED, now.minus(150, ChronoUnit.MINUTES)),
            apt("APT-2049", "pat-13", "Mohit Agarwal", "doc-5", "Dr. Arun Kumar", "dept-3", "Orthopedics", today, "02:00 PM", "Shoulder stiffness", AppointmentStatus.CANCELLED, now.minus(480, ChronoUnit.MINUTES))
        ));

        // 8. Queue Tokens
        queueTokenRepository.saveAll(List.of(
            tok("tok-1", "GM-099", "pat-11", "Prakash Jha", "doc-1", "Dr. Ravi Kumar", "dept-1", "General Medicine", today, "Walk-in", TokenStatus.COMPLETED, false, "", 1, now.minus(75, ChronoUnit.MINUTES), now.minus(68, ChronoUnit.MINUTES), now.minus(65, ChronoUnit.MINUTES), now.minus(55, ChronoUnit.MINUTES)),
            tok("tok-2", "GM-100", "pat-14", "Sunita Choudhary", "doc-1", "Dr. Ravi Kumar", "dept-1", "General Medicine", today, "Appointment", TokenStatus.COMPLETED, false, "", 2, now.minus(60, ChronoUnit.MINUTES), now.minus(52, ChronoUnit.MINUTES), now.minus(50, ChronoUnit.MINUTES), now.minus(40, ChronoUnit.MINUTES)),
            tok("tok-3", "GM-101", "pat-2", "Lakshmi Narayanan", "doc-1", "Dr. Ravi Kumar", "dept-1", "General Medicine", today, "Appointment", TokenStatus.IN_CONSULTATION, false, "", 3, now.minus(45, ChronoUnit.MINUTES), now.minus(8, ChronoUnit.MINUTES), now.minus(5, ChronoUnit.MINUTES), null),
            tok("tok-4", "GM-102", "pat-3", "Rohan Malhotra", "doc-1", "Dr. Ravi Kumar", "dept-1", "General Medicine", today, "Walk-in", TokenStatus.WAITING, false, "", 4, now.minus(35, ChronoUnit.MINUTES), null, null, null),
            tok("tok-5", "GM-103", "pat-5", "Siddharth Bansal", "doc-1", "Dr. Ravi Kumar", "dept-1", "General Medicine", today, "Walk-in", TokenStatus.WAITING, false, "", 5, now.minus(25, ChronoUnit.MINUTES), null, null, null),
            tok("tok-6", "GM-104", "pat-1", "Arun Verma", "doc-1", "Dr. Ravi Kumar", "dept-1", "General Medicine", today, "Appointment", TokenStatus.WAITING, false, "", 6, now.minus(18, ChronoUnit.MINUTES), null, null, null),
            tok("tok-7", "GM-098", "pat-15", "Nikhil Menon", "doc-1", "Dr. Ravi Kumar", "dept-1", "General Medicine", today, "Walk-in", TokenStatus.NO_SHOW, false, "", 0, now.minus(90, ChronoUnit.MINUTES), now.minus(80, ChronoUnit.MINUTES), null, null),
            tok("tok-8", "CD-101", "pat-7", "Harishchandra Patel", "doc-3", "Dr. Priya Sharma", "dept-2", "Cardiology", today, "Walk-in", TokenStatus.IN_CONSULTATION, true, "Senior Citizen Assistance", 1, now.minus(40, ChronoUnit.MINUTES), now.minus(7, ChronoUnit.MINUTES), now.minus(4, ChronoUnit.MINUTES), null),
            tok("tok-9", "CD-102", "pat-4", "Geeta Subramanian", "doc-3", "Dr. Priya Sharma", "dept-2", "Cardiology", today, "Appointment", TokenStatus.WAITING, true, "Senior Citizen Priority", 2, now.minus(28, ChronoUnit.MINUTES), null, null, null),
            tok("tok-10", "CD-103", "pat-8", "Anjali Deshpande", "doc-3", "Dr. Priya Sharma", "dept-2", "Cardiology", today, "Walk-in", TokenStatus.WAITING, false, "", 3, now.minus(20, ChronoUnit.MINUTES), null, null, null),
            tok("tok-11", "OR-101", "pat-17", "Gaurav Sharma", "doc-5", "Dr. Arun Kumar", "dept-3", "Orthopedics", today, "Walk-in", TokenStatus.CALLED, false, "", 1, now.minus(32, ChronoUnit.MINUTES), now.minus(2, ChronoUnit.MINUTES), null, null),
            tok("tok-12", "OR-102", "pat-19", "Tarun Bhatia", "doc-5", "Dr. Arun Kumar", "dept-3", "Orthopedics", today, "Walk-in", TokenStatus.WAITING, false, "", 2, now.minus(15, ChronoUnit.MINUTES), null, null, null),
            tok("tok-13", "DM-101", "pat-16", "Ritika Sen", "doc-7", "Dr. Meena Devi", "dept-4", "Dermatology", today, "Walk-in", TokenStatus.WAITING, false, "", 1, now.minus(14, ChronoUnit.MINUTES), null, null, null),
            tok("tok-14", "PD-101", "pat-12", "Kavya Venkatesh", "doc-8", "Dr. Karthik Raj", "dept-5", "Pediatrics", today, "Appointment", TokenStatus.WAITING, false, "", 1, now.minus(12, ChronoUnit.MINUTES), null, null, null),
            tok("tok-15", "EN-101", "pat-20", "Meera Krishnan", "doc-10", "Dr. Rajeshwari Menon", "dept-6", "ENT", today, "Walk-in", TokenStatus.COMPLETED, false, "", 1, now.minus(50, ChronoUnit.MINUTES), now.minus(45, ChronoUnit.MINUTES), now.minus(42, ChronoUnit.MINUTES), now.minus(31, ChronoUnit.MINUTES)),
            tok("tok-16", "EN-102", "pat-18", "Padma Venkataraman", "doc-10", "Dr. Rajeshwari Menon", "dept-6", "ENT", today, "Walk-in", TokenStatus.SKIPPED, false, "", 2, now.minus(30, ChronoUnit.MINUTES), now.minus(22, ChronoUnit.MINUTES), null, null)
        ));

        // 9. Notifications
        notificationRepository.saveAll(List.of(
            notif("notif-1", Role.PATIENT, "pat-1", "TOKEN", "Token Generated Successfully", "Your token GM-104 for Dr. Ravi Kumar (General Medicine) is active. Queue position: 3rd.", false, now.minus(18, ChronoUnit.MINUTES)),
            notif("notif-2", Role.PATIENT, "pat-1", "QUEUE", "Queue Position Updated", "GM-101 has entered consultation room OPD-101. Your turn is approaching.", false, now.minus(5, ChronoUnit.MINUTES)),
            notif("notif-3", Role.PATIENT, "pat-1", "APPOINTMENT", "Appointment Confirmed", "Appointment APT-2041 with Dr. Priya Sharma (Cardiology) is confirmed for 10:30 AM.", true, now.minus(1400, ChronoUnit.MINUTES)),
            notif("notif-4", Role.DOCTOR, "doc-1", "QUEUE", "Patient Checked In", "Arun Verma (GM-104) joined your General Medicine OPD queue.", false, now.minus(18, ChronoUnit.MINUTES)),
            notif("notif-5", Role.RECEPTIONIST, null, "ALERT", "Priority Token Assigned", "CD-102 (Geeta Subramanian) marked as Senior Citizen Priority in Cardiology queue.", false, now.minus(28, ChronoUnit.MINUTES)),
            notif("notif-6", Role.ADMIN, null, "ALERT", "Daily OPD Operations Started", "All 6 departments and 8 morning doctors are active for today’s OPD session.", true, now.minus(120, ChronoUnit.MINUTES))
        ));
    }

    private String dayOffset(int offsetDays) {
        return LocalDate.now().plusDays(offsetDays).toString();
    }

    private DepartmentEntity dept(String id, String code, String name, String desc, String icon) {
        DepartmentEntity d = new DepartmentEntity();
        d.setId(id);
        d.setCode(code);
        d.setName(name);
        d.setDescription(desc);
        d.setIconName(icon);
        d.setActive(true);
        return d;
    }

    private DoctorEntity doc(
        String id, String name, String email, String phone, String spec, String exp,
        String deptId, String deptName, String hours, DoctorAvailability avail,
        String workingDaysCsv, String breakTime, String room
    ) {
        DoctorEntity d = new DoctorEntity();
        d.setId(id);
        d.setName(name);
        d.setEmail(email);
        d.setPhone(phone);
        d.setSpecialization(spec);
        d.setExperience(exp);
        d.setDepartmentId(deptId);
        d.setDepartmentName(deptName);
        d.setConsultationHours(hours);
        d.setAvailabilityStatus(avail);
        d.setWorkingDaysCsv(workingDaysCsv);
        d.setBreakTime(breakTime);
        d.setRoomNumber(room);
        d.setActive(true);
        return d;
    }

    private ReceptionistEntity rec(
        String id, String empId, String name, String email, String phone, String desk, String shift, boolean active
    ) {
        ReceptionistEntity r = new ReceptionistEntity();
        r.setId(id);
        r.setEmployeeId(empId);
        r.setName(name);
        r.setEmail(email);
        r.setPhone(phone);
        r.setDesk(desk);
        r.setShift(shift);
        r.setActive(active);
        return r;
    }

    private PatientEntity pat(
        String id, String code, String name, String email, String phone, String gender, String dob, String regDate
    ) {
        PatientEntity p = new PatientEntity();
        p.setId(id);
        p.setPatientCode(code);
        p.setName(name);
        p.setEmail(email);
        p.setPhone(phone);
        p.setGender(gender);
        p.setDob(dob);
        p.setRegistrationDate(regDate);
        return p;
    }

    private UserEntity user(
        String id, String name, String email, String phone, Role role, String profileId, String hash
    ) {
        UserEntity u = new UserEntity();
        u.setId(id);
        u.setName(name);
        u.setEmail(email);
        u.setPhone(phone);
        u.setRole(role);
        u.setLinkedProfileId(profileId);
        u.setPasswordHash(hash);
        u.setActive(true);
        return u;
    }

    private AppointmentEntity apt(
        String id, String patId, String patName, String docId, String docName,
        String deptId, String deptName, String date, String slot, String reason,
        AppointmentStatus status, Instant createdAt
    ) {
        AppointmentEntity a = new AppointmentEntity();
        a.setId(id);
        a.setPatientId(patId);
        a.setPatientName(patName);
        a.setDoctorId(docId);
        a.setDoctorName(docName);
        a.setDepartmentId(deptId);
        a.setDepartmentName(deptName);
        a.setDate(date);
        a.setTimeSlot(slot);
        a.setReason(reason);
        a.setStatus(status);
        a.setCreatedAt(createdAt);
        return a;
    }

    private QueueTokenEntity tok(
        String id, String num, String patId, String patName, String docId, String docName,
        String deptId, String deptName, String sessionDate, String visitType, TokenStatus status,
        boolean priority, String priorityReason, int seq, Instant createdAt, Instant calledAt,
        Instant start, Instant end
    ) {
        QueueTokenEntity t = new QueueTokenEntity();
        t.setId(id);
        t.setTokenNumber(num);
        t.setPatientId(patId);
        t.setPatientName(patName);
        t.setDoctorId(docId);
        t.setDoctorName(docName);
        t.setDepartmentId(deptId);
        t.setDepartmentName(deptName);
        t.setSessionDate(sessionDate);
        t.setVisitType(visitType);
        t.setStatus(status);
        t.setPriority(priority);
        t.setPriorityReason(priorityReason);
        t.setSequenceOrder(seq);
        t.setCreatedAt(createdAt);
        t.setCalledAt(calledAt);
        t.setConsultationStartTime(start);
        t.setConsultationEndTime(end);
        return t;
    }

    private NotificationEntity notif(
        String id, Role role, String targetUserId, String cat, String title, String msg, boolean read, Instant createdAt
    ) {
        NotificationEntity n = new NotificationEntity();
        n.setId(id);
        n.setTargetRole(role);
        n.setTargetUserId(targetUserId);
        n.setCategory(cat);
        n.setTitle(title);
        n.setMessage(msg);
        n.setReadFlag(read);
        n.setCreatedAt(createdAt);
        return n;
    }
}
