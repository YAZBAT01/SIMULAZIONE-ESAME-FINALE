import { Assignment } from "../models/Assignment.js";
import { Course } from "../models/Course.js";
import { User } from "../models/User.js";

export async function seedDatabase(): Promise<void> {
  await Assignment.updateMany(
    { status: "DA_COMPLETARE" },
    { $set: { status: "ASSEGNATO" } },
  );
  if (await User.countDocuments()) return;

  const [, luca, giulia, marco] = await User.create([
    {
      name: "Anna Verdi",
      email: "academy@azienda.it",
      password: "Academy123!",
      role: "ACADEMY",
    },
    {
      name: "Luca Rossi",
      email: "luca.rossi@azienda.it",
      password: "Dipendente123!",
      role: "EMPLOYEE",
      department: "Commerciale",
    },
    {
      name: "Giulia Bianchi",
      email: "giulia.bianchi@azienda.it",
      password: "Dipendente123!",
      role: "EMPLOYEE",
      department: "Risorse Umane",
    },
    {
      name: "Marco Neri",
      email: "marco.neri@azienda.it",
      password: "Dipendente123!",
      role: "EMPLOYEE",
      department: "IT",
    },
  ]);

  const [safety, cyber, communication, privacy] = await Course.create([
    {
      title: "Sicurezza sul lavoro",
      description:
        "Formazione obbligatoria sui rischi e sulle procedure aziendali.",
      category: "Sicurezza",
      durationHours: 4,
      mandatory: true,
    },
    {
      title: "Cybersecurity awareness",
      description:
        "Buone pratiche per proteggere dati, account e dispositivi aziendali.",
      category: "Digitale",
      durationHours: 2,
    },
    {
      title: "Comunicazione efficace",
      description:
        "Strumenti pratici per una comunicazione chiara e collaborativa.",
      category: "Soft skill",
      durationHours: 6,
    },
    {
      title: "Privacy e GDPR",
      description: "Principi di trattamento corretto dei dati personali.",
      category: "Compliance",
      durationHours: 3,
    },
  ]);

  await Assignment.create([
    {
      courseId: safety._id,
      employeeId: luca._id,
      dueDate: new Date("2027-01-20"),
      status: "ASSEGNATO",
    },
    {
      courseId: cyber._id,
      employeeId: luca._id,
      dueDate: new Date("2026-12-22"),
      status: "ASSEGNATO",
    },
    {
      courseId: communication._id,
      employeeId: luca._id,
      dueDate: new Date("2026-11-10"),
      status: "COMPLETATO",
      completedAt: new Date(),
    },
    {
      courseId: safety._id,
      employeeId: giulia._id,
      dueDate: new Date("2027-01-20"),
      status: "ASSEGNATO",
    },
    {
      courseId: privacy._id,
      employeeId: giulia._id,
      dueDate: new Date("2026-12-10"),
      status: "SCADUTO",
    },
    {
      courseId: cyber._id,
      employeeId: marco._id,
      dueDate: new Date("2026-12-30"),
      status: "COMPLETATO",
      completedAt: new Date(),
    },
  ]);
}
